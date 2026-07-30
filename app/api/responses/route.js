import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import path from 'path';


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

    // 2. GoogleAuth lee directamente el JSON desde el disco
    const auth = new google.auth.GoogleAuth({
      keyFile: credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    const sheets = google.sheets({ version: 'v4', auth });
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;

    // 3. Consultar las respuestas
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