'use client';

import { useEffect, useState } from 'react';

type FormResponse = Record<string, string>;

export default function RespuestasPage() {
  const [data, setData] = useState<FormResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    async function loadResponses() {
      try {
        const res = await fetch('/api/responses');
        const json = await res.json();
        if (json.responses) {
          setData(json.responses);
        }
      } catch (err) {
        console.error('Error cargando datos:', err);
      } finally {
        setLoading(false);
      }
    }

    loadResponses();
  }, []);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? data.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === data.length - 1 ? 0 : prev + 1));
  };

  if (loading) return <p className="p-4 text-center">Cargando respuestas...</p>;
  if (data.length === 0) return <p className="p-4 text-center">No hay respuestas aún.</p>;

  // Obtener las 3 tarjetas visibles comenzando desde currentIndex
  const getVisibleCards = () => {
    const total = data.length;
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
      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-[#e0409c] tracking-wide uppercase">
          Nuestros Asegurados
        </h1>
        <h2 className="text-2xl font-bold text-black mt-1">
          nos avalan
        </h2>
      </div>

      {/* Sección Carrusel */}
      <div className="relative w-full flex items-center justify-center gap-4 md:gap-6 ">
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
        <div className="flex items-center justify-center gap-4 md:gap-6 w-full max-w-4xl overflow-hidden py-4 ">
          {visibleCards.map(({ item, originalIndex }, visibleIndex) => {
            // La primera tarjeta de izquierda a derecha (index 0) es la que resalta
            const isHighlighted = visibleIndex === 0;

            // Obtener el comentario de la pregunta "danos tu comentarios" (o fallbacks)
            const comentario =
              item['danos tu comentarios'] ||
              item['Danos tus comentarios'] ||
              item['Comentario'] ||
              item['Opinion'] ||
              Object.values(item)[0] ||
              'Sin comentarios';

            // Obtener el correo de la pregunta "Dirección de correo electrónico" (o fallbacks)
            const correo =
              item['Dirección de correo electrónico'] ||
              item['Direccion de correo electronico'] ||
              item['Correo electrónico'] ||
              item['Email'] ||
              'Sin correo registrado';

             // Obtener el correo de la pregunta "Dirección de correo electrónico" (o fallbacks)
            const nombre =
              item['Nombre'] ||
              item['Nombres'] ||
              item['Nombre y Apellido'] ||
              item['Apellido'] ||
              'Sin Identificación';

            // 1. Puntuación original recibida
            const rawRating = parseInt(
              item['Valoración'] || item['Escala de satisfacción'] || item['Calificacion'] || '5',
              10
            );

            // 2. Inversión del rating (5 pasa a 1, 1 pasa a 5)
            //const rating = 6 - rawRating;
            const rating =  rawRating;
            return (
              <div
                key={originalIndex}
                className={`flex-1 transition-all duration-300 ease-in-out rounded-3xl p-6 flex flex-col justify-between shadow-md ${
                  isHighlighted
                    ? 'bg-[#e0409c] text-white scale-105 z-10 min-h-[360px] mr-4 md:mr-8'
                    : 'bg-[#f4f4f4] text-gray-800 hidden sm:flex min-h-[320px]'
                }`}
              >
                {/* Rating (Estrellas) */}
                <div className="flex gap-1 justify-start mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg
                      key={star}
                      className={`w-6 h-6 fill-current ${
                        star <= rating
                          //? isHighlighted ? 'text-white' : 'text-[#6200ee]'
                          ? isHighlighted ? 'text-yellow-400' : 'text-[#6200ee]'
                          : isHighlighted ? 'text-pink-300' : 'text-purple-200'
                      }`}
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  ))}
                </div>

                {/* Contenido / Respuesta a "danos tu comentarios" */}
                <p
                  className={`text-sm italic flex-grow leading-relaxed ${
                    isHighlighted ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  "{comentario}"
                </p>

                {/* Cliente / Respuesta a "Nombre" */}
                <div className="mt-6 pt-3 border-t border-opacity-20 border-gray-400">
                  <p
                    className={`font-semibold text-sm truncate ${
                      isHighlighted ? 'text-white' : 'text-gray-900'
                    }`}
                    title={nombre}
                  >
                    {nombre}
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
    </main>
  );
}