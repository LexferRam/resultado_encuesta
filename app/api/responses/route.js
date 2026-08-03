import { google } from 'googleapis';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const startDateParam = searchParams.get('startDate'); // YYYY-MM-DD
        const endDateParam = searchParams.get('endDate');     // YYYY-MM-DD

        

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

        // Obtener los datos (se asume que la hoja se llama Hoja 1 o Respuestas de formularios 1)
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId,
            //range: 'Respuestas de formularios 1!A1:Z', // Ajusta la hoja si es necesario
            range: 'A1:Z100',
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return NextResponse.json({ responses: [] });
        }

        const headers = rows[0];
        const dataRows = rows.slice(1);

        // Mapear filas a objetos
        let formattedData = dataRows.map((row) => {
            const obj = {};
            headers.forEach((header, index) => {
                obj[header] = row[index] || '';
            });
            return obj;
        });

        if (startDateParam && endDateParam) {
            const start = new Date(`${startDateParam}T00:00:00`);
            const end = new Date(`${endDateParam}T23:59:59`);

            formattedData = formattedData.filter((item) => {
                const dateStr = item['Marca temporal'] || item['Timestamp'] || item['Fecha'];
                if (!dateStr) return false;

                const itemDate = parseGoogleSheetsDate(dateStr);
                if (!itemDate) return false;

                return itemDate >= start && itemDate <= end;
            });
        }

        // 2. Filtrado por rango de fechas (si se enviaron parámetros)
        // Helper para convertir el string de fecha de Google Sheets a un objeto Date válido
        function parseGoogleSheetsDate(dateStr) {
            if (!dateStr) return null;

            // Si contiene '/' asumimos formato DD/MM/YYYY o D/M/YYYY y lo procesamos manualmente primero
            // para evitar que new Date() lo confunda con el formato de EE.UU. (MM/DD/YYYY)
            if (dateStr.includes('/')) {
                const parts = dateStr.trim().split(' ');
                const dateParts = parts[0].split('/');

                if (dateParts.length === 3) {
                    const day = parseInt(dateParts[0], 10);
                    const month = parseInt(dateParts[1], 10) - 1; // Los meses en JS van de 0 a 11
                    const year = parseInt(dateParts[2], 10);

                    let hours = 0, minutes = 0, seconds = 0;

                    if (parts[1]) {
                        const timeParts = parts[1].split(':');
                        hours = parseInt(timeParts[0] || '0', 10);
                        minutes = parseInt(timeParts[1] || '0', 10);
                        seconds = parseInt(timeParts[2] || '0', 10);
                    }

                    const parsed = new Date(year, month, day, hours, minutes, seconds);
                    if (!isNaN(parsed.getTime())) return parsed;
                }
            }

            // Si no contiene '/' (por ejemplo, formato ISO YYYY-MM-DD) o falló el procesamiento manual,
            // intentamos usar el constructor de Date directamente.
            let parsed = new Date(dateStr);
            if (!isNaN(parsed.getTime())) return parsed;

            return null;
        }

        // ... DENTRO DE TU FUNCIÓN GET ...

        // 6. Filtrado por rango de fechas
        if (startDateParam || endDateParam) {
            // Creamos objetos Date para los límites
            // T00:00:00 para asegurar el inicio del día
            const start = startDateParam ? new Date(`${startDateParam}T00:00:00`) : null;
            // T23:59:59 para incluir todo el día final completo
            const end = endDateParam ? new Date(`${endDateParam}T23:59:59`) : null;

            formattedData = formattedData.filter((item) => {
                // Buscar la columna de la marca de tiempo de Google Forms
                const dateStr = item['Marca temporal'] || item['Timestamp'] || item['Fecha'];

                // Si la fila no tiene campo de fecha, la ignoramos o excluimos
                if (!dateStr) return false;

                const itemDate = parseGoogleSheetsDate(dateStr);

                // Si la fecha no se pudo procesar, no pasa el filtro
                if (!itemDate) return false;

                // Evaluamos el rango
                if (start && itemDate < start) return false;
                if (end && itemDate > end) return false;

                return true;
            });
        }

        return NextResponse.json({ responses: formattedData });
    } catch (error) {
        console.error('Error fetching Google Form responses:', error);
        return NextResponse.json(
            { error: 'Error obteniendo respuestas' },
            { status: 500 }
        );
    }
}