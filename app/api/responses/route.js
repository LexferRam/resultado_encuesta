import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function GET() {
  try {
    // 1. Configurar la autenticación con variables de entorno
    // Las credenciales se leen desde las variables de entorno configuradas en Vercel
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        // Es importante reemplazar los caracteres de escape '\\n' por saltos de línea reales '\n'
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'A1:Z100',
    });

    const rows = response.data.values;

    if (!rows || rows.length === 0) {
      return NextResponse.json({ responses: [] });
    }

    const headers = rows[0];
    const dataRows = rows.slice(1);

    const formattedResponses = dataRows.map((row) => {
      const responseObj = {};
      headers.forEach((header, index) => {
        responseObj[header] = row[index] || '';
      });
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