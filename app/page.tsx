'use client';

import { useEffect, useState } from 'react';

type FormResponse = Record<string, string>;

export default function RespuestasPage() {
  const [data, setData] = useState<FormResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Estados para el filtro de fechas
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    async function loadResponses() {
      // Si solo una de las dos fechas está seleccionada, no ejecutamos la búsqueda filtrada aún
      const hasBothDates = startDate && endDate;
      const hasOnlyOneDate = (startDate && !endDate) || (!startDate && endDate);

      if (hasOnlyOneDate) {
        // Opcional: No hace fetch hasta que el usuario complete ambos campos
        return;
      }

      setLoading(true);
      try {
        const params = new URLSearchParams();

        // Solo adjuntamos los parámetros si AMBAS fechas existen
        if (hasBothDates) {
          params.append('startDate', startDate);
          params.append('endDate', endDate);
        }
        if (!hasBothDates) {
          setData([]);
          return;
        }

        const url = `/api/responses${params.toString() ? `?${params.toString()}` : ''}`;
        const res = await fetch(url);
        const json = await res.json();

        if (json.responses) {
          setData(json.responses);
          setCurrentIndex(0); // Reiniciamos la tarjeta activa al filtrar
        }
      } catch (err) {
        console.error('Error cargando datos:', err);
      } finally {
        setLoading(false);
      }
    }

    loadResponses();
  }, [startDate, endDate]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? data.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === data.length - 1 ? 0 : prev + 1));
  };

  const getVisibleCards = () => {
    const total = data.length;
    if (total === 0) return [];
    if (total === 1) return [{ item: data[0], originalIndex: 0 }];

    const second = (currentIndex + 1) % total;
    const third = (currentIndex + 2) % total;

    if (total === 2) {
      return [
        { item: data[currentIndex], originalIndex: currentIndex },
        { item: data[second], originalIndex: second }
      ];
    }

    return [
      { item: data[currentIndex], originalIndex: currentIndex },
      { item: data[second], originalIndex: second },
      { item: data[third], originalIndex: third }
    ];
  };

  const visibleCards = getVisibleCards();

  return (
    <main className="py-12 px-4 max-w-6xl mx-auto flex flex-col items-center">
      {/* Encabezado */}
      <div className="text-center mb-6">
        <h1 className="text-3xl font-extrabold text-[#e0409c] tracking-wide uppercase">
          Nuestros Asegurados
        </h1>
        <h2 className="text-2xl font-bold text-black mt-1">
          nos avalan
        </h2>
      </div>

    
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex flex-wrap items-center justify-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex flex-col text-xs font-semibold text-gray-600">
            <label htmlFor="startDate" className="mb-1">Fecha Desde:</label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e0409c] text-gray-800"
            />
          </div>

          <div className="flex flex-col text-xs font-semibold text-gray-600">
            <label htmlFor="endDate" className="mb-1">Fecha Hasta:</label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#e0409c] text-gray-800"
            />
          </div>

          {(startDate || endDate) && (
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="self-end mb-0.5 text-xs text-[#e0409c] hover:underline font-bold px-2 py-1.5"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Mensaje de ayuda si solo seleccionó un control */}
        {((startDate && !endDate) || (!startDate && endDate)) && (
          <p className="text-xs text-amber-600 font-medium">
            * Selecciona ambas fechas para aplicar el filtro por rango.
          </p>
        )}
      </div>

      {/* Estados de Carga / Sin Resultados */}
      {loading ? (
        <p className="p-8 text-center text-gray-500">Cargando respuestas...</p>
      ) : data.length === 0 ? (
        <p className="p-8 text-center text-gray-500">No se encontraron respuestas para el rango seleccionado.</p>
      ) : (
        /* Sección Carrusel */
        <div className="relative w-full flex items-center justify-center gap-4 md:gap-6">
          {/* Botón Izquierdo */}
          <button
            onClick={prevSlide}
            className="p-2 text-[#e0409c] hover:scale-110 transition-transform focus:outline-none"
            aria-label="Anterior"
          >
            <svg className="w-10 h-10 fill-current" viewBox="0 0 24 24">
              <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z" />
            </svg>
          </button>

          {/* Tarjetas */}
          <div className="flex items-center justify-center gap-4 md:gap-6 w-full max-w-4xl overflow-hidden py-4">
            {visibleCards.map(({ item, originalIndex }, visibleIndex) => {
              const isHighlighted = visibleIndex === 0;

              const comentario =
                item['danos tu comentarios'] ||
                item['Danos tus comentarios'] ||
                item['Comentario'] ||
                item['Opinion'] ||
                Object.values(item)[0] ||
                'Sin comentarios';

              const correo =
                item['Dirección de correo electrónico'] ||
                item['Direccion de correo electronico'] ||
                item['Correo electrónico'] ||
                item['Email'] ||
                'Sin correo registrado';
              const Nombre =
                item['Nombre'] ||
                item['Nombres'] ||
                item['Apellidos'] ||
                item['Nombres y Apellidos'] ||
                'Sin correo registrado';

              const rating = parseInt(
                item['Valoracion'] || item['Estrellas'] || item['Calificacion'] || '5',
                10
              );

              return (
                <div
                  key={originalIndex}
                  className={`flex-1 transition-all duration-300 ease-in-out rounded-3xl p-6 flex flex-col justify-between shadow-md ${isHighlighted
                      ? 'bg-[#e0409c] text-white scale-105 z-10 min-h-[360px]'
                      : 'bg-[#f4f4f4] text-gray-800 hidden sm:flex min-h-[320px]'
                    }`}
                >
                  {/* Rating (Estrellas) */}
                  <div className="flex gap-1 justify-start mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-6 h-6 fill-current ${star <= rating
                            ? isHighlighted ? 'text-yellow-400' : 'text-[#6200ee]'
                            : isHighlighted ? 'text-pink-300' : 'text-purple-200'
                          }`}
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                    ))}
                  </div>

                  {/* Contenido / Comentario */}
                  <p
                    className={`text-sm italic flex-grow leading-relaxed ${isHighlighted ? 'text-white' : 'text-gray-700'
                      }`}
                  >
                    "{comentario}"
                  </p>

                  {/* Correo del usuario */}
                  <div className="mt-6 pt-3 border-t border-opacity-20 border-gray-400">
                    <p
                      className={`font-semibold text-sm truncate ${isHighlighted ? 'text-white' : 'text-gray-900'
                        }`}
                      title={Nombre}
                    >
                      {Nombre}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Botón Derecho */}
          <button
            onClick={nextSlide}
            className="p-2 text-[#e0409c] hover:scale-110 transition-transform focus:outline-none"
            aria-label="Siguiente"
          >
            <svg className="w-10 h-10 fill-current" viewBox="0 0 24 24">
              <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
            </svg>
          </button>
        </div>
      )}
    </main>
  );
}