import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function GET() {
  try {
    const envCredentials = process.env.GOOGLE_CREDENTIALS;

    if (!envCredentials) {
      throw new Error('La variable de entorno GOOGLE_CREDENTIALS no está definida.');
    }

    // 1. Parsear el JSON guardado en Vercel
    const credentials = typeof envCredentials === 'string'
      ? JSON.parse(envCredentials)
      : envCredentials;

    // 2. Corregir formato de private_key por si Vercel escapó los \n
    if (credentials.private_key) {
      credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
    }

    // 3. Autenticación directa con JWT para evitar problemas de descubrimiento en Vercel
    const auth = new google.auth.JWT({
      email: credentials.client_email,
      key: credentials.private_key,
      scopes: [
        'https://www.googleapis.com/auth/forms.responses.readonly',
        'https://www.googleapis.com/auth/forms.body.readonly',
      ]
    });

    const forms = google.forms({ version: 'v1', auth });
    const formId = process.env.GOOGLE_FORM_ID;

    if (!formId) {
      throw new Error('La variable de entorno GOOGLE_FORM_ID no está definida.');
    }

    // 4. Obtener las preguntas del formulario para mapear IDs a títulos
    const formMetadata = await forms.forms.get({ formId });
    const questions = formMetadata.data.items || [];
    const questionMap = questions.reduce((map, item) => {
      const questionId = item.questionItem?.question?.questionId;
      if (questionId) {
        // Mapea el ID de la pregunta a su título
        map[questionId] = item.title;
      }
      return map;
    }, {});

    // 5. Consultar las respuestas del formulario
    const response = await forms.forms.responses.list({
      formId,
    });

    const formResponses = response.data.responses;

    if (!formResponses || formResponses.length === 0) {
      return NextResponse.json({ responses: [] });
    }

    // 6. Formatear las respuestas para que sean objetos JSON amigables
    const formattedResponses = formResponses.map((res) => {
      const responseObj = {};
      // Itera sobre las preguntas que obtuvimos para construir el objeto de respuesta
      for (const questionId in questionMap) {
        const title = questionMap[questionId];
        const answer = res.answers?.[questionId];
        // Extraer el valor de la respuesta.
        // Esto maneja respuestas de texto y de opción múltiple (checkboxes).
        const textAnswers = answer?.textAnswers?.answers;
        const value = textAnswers ? textAnswers.map(a => a.value).join(', ') : '';
        responseObj[title] = value;
      }
      return responseObj;
    });

    return NextResponse.json({ responses: formattedResponses });
  } catch (error) {
    console.error('Error fetching Google Form responses:', error);
    return NextResponse.json(
      { error: 'Error al consultar las respuestas del formulario' },
      { status: 500 }
    );
  }
}