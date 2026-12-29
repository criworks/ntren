'use strict';
// Contenido de la guía "Fuerza en casa". Solo datos: las reglas viven en los otros módulos.
const MUSCULOS = {
  "chest": "Pecho",
  "deltoids": "Hombros",
  "upper-back": "Espalda",
  "trapezius": "Trapecio",
  "biceps": "Bíceps",
  "triceps": "Tríceps",
  "forearm": "Antebrazos",
  "abs": "Abdomen",
  "obliques": "Oblicuos",
  "lower-back": "Lumbares",
  "gluteal": "Glúteos",
  "quadriceps": "Cuádriceps",
  "hamstring": "Isquiotibiales",
  "adductors": "Aductores",
  "calves": "Pantorrillas"
};

const EJERCICIOS = [
  {
    "id": "goblet",
    "nombre": "Sentadilla goblet",
    "sesion": "A",
    "principales": [
      "quadriceps",
      "gluteal"
    ],
    "ayudan": [
      "adductors",
      "abs",
      "lower-back"
    ],
    "medida": "repeticiones",
    "min": 8,
    "max": 12,
    "porLado": false,
    "descansoSeg": 90,
    "tecnica": [
      "Mancuerna pegada al pecho, pies al ancho de hombros.",
      "Baja como si te sentaras entre los talones, con el pecho alto.",
      "Sube empujando el piso con todo el pie."
    ],
    "error": "Levantar los talones o dejar que las rodillas se vayan hacia adentro.",
    "masFacil": "Siéntate y levántate de una silla.",
    "masDificil": "Baja en 3 segundos y pausa abajo.",
    "respaldo": {
      "tipo": "Anatomía",
      "detalle": "Extiende rodilla y cadera a la vez. La revisión de glúteo incluye sentadillas con carga entre los ejercicios de activación alta, pero no midió esta variante.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033"
    }
  },
  {
    "id": "flexion",
    "nombre": "Flexión de brazos",
    "sesion": "A",
    "principales": [
      "chest",
      "triceps"
    ],
    "ayudan": [
      "deltoids",
      "abs"
    ],
    "medida": "repeticiones",
    "min": 6,
    "max": 15,
    "porLado": false,
    "descansoSeg": 90,
    "tecnica": [
      "Manos algo más abiertas que los hombros.",
      "Cuerpo en línea recta desde la cabeza hasta los talones.",
      "Baja el pecho cerca del piso y empuja."
    ],
    "error": "Hundir la cadera o abrir los codos a 90 grados.",
    "masFacil": "Manos sobre una mesa firme o un sofá.",
    "masDificil": "Pies elevados en un escalón.",
    "respaldo": {
      "tipo": "Ensayo",
      "detalle": "En 8 semanas, flexiones con carga equivalente al 40 % del máximo dieron ganancias de músculo y fuerza similares al press de banca. Fue un estudio pequeño, con 18 hombres.",
      "fuente": "https://pubmed.ncbi.nlm.nih.gov/29541130/"
    }
  },
  {
    "id": "remo1",
    "nombre": "Remo a una mano",
    "sesion": "A",
    "principales": [
      "upper-back"
    ],
    "ayudan": [
      "biceps",
      "trapezius",
      "deltoids",
      "forearm"
    ],
    "medida": "repeticiones",
    "min": 8,
    "max": 12,
    "porLado": true,
    "descansoSeg": 90,
    "tecnica": [
      "Apoya una mano en una silla firme, con la espalda plana.",
      "Lleva el codo hacia la cadera, no hacia el techo.",
      "Baja lento hasta estirar el brazo."
    ],
    "error": "Girar el tronco para ayudar a subir.",
    "masFacil": "Menos peso y pausa arriba.",
    "masDificil": "Pausa de 2 segundos con el codo atrás.",
    "respaldo": {
      "tipo": "Estudio de activación",
      "detalle": "En el estudio de ACE, el remo inclinado activó al máximo 3 de 5 músculos de la espalda. Se midió con barra; esta versión apoyada reduce la exigencia de la zona lumbar.",
      "fuente": "https://www.acefitness.org/continuing-education/certified/january-2023/8214/what-is-the-best-back-exercise/"
    }
  },
  {
    "id": "puente",
    "nombre": "Puente de glúteos",
    "sesion": "A",
    "principales": [
      "gluteal"
    ],
    "ayudan": [
      "hamstring",
      "lower-back"
    ],
    "medida": "repeticiones",
    "min": 10,
    "max": 15,
    "porLado": false,
    "descansoSeg": 75,
    "tecnica": [
      "Boca arriba, rodillas dobladas, mancuerna sobre la cadera.",
      "Empuja con los talones y sube la cadera.",
      "Aprieta arriba 1 segundo, sin arquear la espalda."
    ],
    "error": "Subir arqueando la zona lumbar.",
    "masFacil": "Sin peso.",
    "masDificil": "Con un solo pie.",
    "respaldo": {
      "tipo": "Revisión de activación",
      "detalle": "El empuje de cadera con barra supera el 60 % de activación del glúteo mayor. El puente en el piso es su versión casera, con menos recorrido.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033"
    }
  },
  {
    "id": "lateral",
    "nombre": "Elevación lateral",
    "sesion": "A",
    "principales": [
      "deltoids"
    ],
    "ayudan": [
      "trapezius"
    ],
    "medida": "repeticiones",
    "min": 10,
    "max": 15,
    "porLado": true,
    "descansoSeg": 60,
    "tecnica": [
      "Un brazo a la vez, codo apenas doblado.",
      "Sube hasta la altura de los hombros.",
      "Baja en 2 o 3 segundos."
    ],
    "error": "Balancear el cuerpo o encoger los hombros.",
    "masFacil": "Con la barra de la mancuerna sin discos.",
    "masDificil": "Pausa de 1 segundo arriba.",
    "respaldo": {
      "tipo": "Estudio de activación",
      "detalle": "Junto con el press de hombros, fue de los que más activaron la parte lateral del hombro, y el que más activó la posterior entre cuatro ejercicios.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7706677"
    }
  },
  {
    "id": "curl",
    "nombre": "Curl de bíceps",
    "sesion": "A",
    "principales": [
      "biceps"
    ],
    "ayudan": [
      "forearm"
    ],
    "medida": "repeticiones",
    "min": 10,
    "max": 15,
    "porLado": false,
    "descansoSeg": 60,
    "tecnica": [
      "De pie, codos pegados al cuerpo.",
      "Sube sin mover los hombros.",
      "Baja hasta estirar el brazo por completo."
    ],
    "error": "Impulsarte con la espalda.",
    "masFacil": "Alterna los brazos.",
    "masDificil": "Baja en 4 segundos.",
    "respaldo": {
      "tipo": "Anatomía",
      "detalle": "Doblar el codo es la función directa del bíceps. No revisé un estudio específico; los remos ya lo trabajan y este ejercicio lo completa.",
      "fuente": null
    }
  },
  {
    "id": "triceps",
    "nombre": "Extensión de tríceps sobre la cabeza",
    "sesion": "A",
    "principales": [
      "triceps"
    ],
    "ayudan": [
      "deltoids"
    ],
    "medida": "repeticiones",
    "min": 10,
    "max": 15,
    "porLado": false,
    "descansoSeg": 60,
    "tecnica": [
      "Una mancuerna con ambas manos sobre la cabeza.",
      "Baja por detrás de la nuca doblando solo los codos.",
      "Estira hasta arriba, con las costillas abajo."
    ],
    "error": "Arquear la espalda.",
    "masFacil": "Sentado, con menos peso.",
    "masDificil": "Pausa de 1 segundo abajo.",
    "respaldo": {
      "tipo": "Ensayo",
      "detalle": "Entrenar el tríceps con el brazo sobre la cabeza dio más crecimiento que hacerlo con el brazo abajo. Ese ensayo (Maeo 2023, citado en la fuente) usó polea, no mancuerna.",
      "fuente": "https://doi.org/10.3389/fphys.2023.1272106"
    }
  },
  {
    "id": "plancha",
    "nombre": "Plancha frontal",
    "sesion": "A",
    "principales": [
      "abs",
      "obliques"
    ],
    "ayudan": [
      "deltoids",
      "gluteal",
      "quadriceps"
    ],
    "medida": "segundos",
    "min": 20,
    "max": 45,
    "porLado": false,
    "descansoSeg": 60,
    "tecnica": [
      "Antebrazos en el piso, codos bajo los hombros.",
      "Aprieta glúteos y abdomen, y respira.",
      "Termina la serie cuando la cadera empiece a caer."
    ],
    "error": "Aguantar minutos con la espalda hundida.",
    "masFacil": "Con las rodillas apoyadas.",
    "masDificil": "Levanta un pie, 10 segundos por lado.",
    "respaldo": {
      "tipo": "Revisión de activación",
      "detalle": "Trabaja sobre todo el recto abdominal y el oblicuo interno, bastante más que la zona lumbar. Entrena al tronco para no doblarse; no quema grasa localizada.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7345922/"
    }
  },
  {
    "id": "rumano",
    "nombre": "Peso muerto rumano",
    "sesion": "B",
    "principales": [
      "hamstring",
      "gluteal"
    ],
    "ayudan": [
      "lower-back",
      "forearm",
      "trapezius"
    ],
    "medida": "repeticiones",
    "min": 8,
    "max": 12,
    "porLado": false,
    "descansoSeg": 90,
    "tecnica": [
      "De pie, rodillas apenas dobladas.",
      "Lleva la cadera atrás; las mancuernas rozan los muslos.",
      "Para al sentir tirantez atrás del muslo y vuelve apretando glúteos."
    ],
    "error": "Redondear la espalda o convertirlo en sentadilla.",
    "masFacil": "Sin peso, tocando con la cadera una pared detrás.",
    "masDificil": "A una pierna, con apoyo.",
    "respaldo": {
      "tipo": "Revisión de activación",
      "detalle": "En la versión rumana los isquiotibiales se activan más que los músculos lumbares, al revés que en el peso muerto convencional.",
      "fuente": "https://pubmed.ncbi.nlm.nih.gov/32107499/"
    }
  },
  {
    "id": "pressuelo",
    "nombre": "Press de pecho en el piso",
    "sesion": "B",
    "principales": [
      "chest",
      "triceps"
    ],
    "ayudan": [
      "deltoids"
    ],
    "medida": "repeticiones",
    "min": 8,
    "max": 12,
    "porLado": false,
    "descansoSeg": 90,
    "tecnica": [
      "Boca arriba, rodillas dobladas, codos a unos 45 grados del cuerpo.",
      "Empuja las mancuernas hacia el techo.",
      "Baja hasta que los codos toquen suave el piso."
    ],
    "error": "Rebotar los codos en el piso.",
    "masFacil": "Un brazo a la vez, con menos peso.",
    "masDificil": "Baja en 3 segundos y pausa en el piso.",
    "respaldo": {
      "tipo": "Anatomía",
      "detalle": "Es el gesto del press de banca sin necesitar banca. El piso limita el recorrido, por eso se combina con las flexiones.",
      "fuente": "https://pubmed.ncbi.nlm.nih.gov/29541130/"
    }
  },
  {
    "id": "remo2",
    "nombre": "Remo inclinado",
    "sesion": "B",
    "principales": [
      "upper-back",
      "trapezius"
    ],
    "ayudan": [
      "biceps",
      "lower-back",
      "deltoids",
      "forearm"
    ],
    "medida": "repeticiones",
    "min": 8,
    "max": 12,
    "porLado": false,
    "descansoSeg": 90,
    "tecnica": [
      "Inclina el tronco desde la cadera, con la espalda recta.",
      "Lleva ambos codos atrás y junta las escápulas.",
      "Baja controlado, sin mover el tronco."
    ],
    "error": "Enderezarte en cada repetición.",
    "masFacil": "Usa el remo a una mano, con apoyo.",
    "masDificil": "Pausa de 2 segundos arriba.",
    "respaldo": {
      "tipo": "Estudio de activación",
      "detalle": "Fue la mejor opción única para la espalda en el estudio de ACE, hecho con barra. Para el dorsal ganaron las dominadas: una barra de puerta sería una buena primera compra.",
      "fuente": "https://www.acefitness.org/continuing-education/certified/january-2023/8214/what-is-the-best-back-exercise/"
    }
  },
  {
    "id": "escalon",
    "nombre": "Subida al escalón",
    "sesion": "B",
    "principales": [
      "gluteal",
      "quadriceps"
    ],
    "ayudan": [
      "hamstring",
      "calves",
      "adductors"
    ],
    "medida": "repeticiones",
    "min": 8,
    "max": 12,
    "porLado": true,
    "descansoSeg": 90,
    "tecnica": [
      "Pie completo sobre un escalón firme.",
      "Sube empujando con la pierna de arriba.",
      "Baja lento, sin dejarte caer."
    ],
    "error": "Impulsarte con el pie de abajo.",
    "masFacil": "Escalón más bajo, sin peso.",
    "masDificil": "Escalón más alto o bajada en 3 segundos.",
    "respaldo": {
      "tipo": "Revisión de activación",
      "detalle": "Tuvo la mayor activación del glúteo mayor entre todos los ejercicios revisados. Además se parece mucho a subir el cerro.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033"
    }
  },
  {
    "id": "press",
    "nombre": "Press de hombros de pie",
    "sesion": "B",
    "principales": [
      "deltoids"
    ],
    "ayudan": [
      "triceps",
      "trapezius",
      "abs"
    ],
    "medida": "repeticiones",
    "min": 8,
    "max": 12,
    "porLado": false,
    "descansoSeg": 90,
    "tecnica": [
      "Mancuernas a la altura de los hombros.",
      "Empuja hacia arriba sin arquear la espalda.",
      "Baja controlado hasta los hombros."
    ],
    "error": "Echar el tronco hacia atrás.",
    "masFacil": "Sentado, o un brazo a la vez.",
    "masDificil": "De pie, un brazo a la vez, sin inclinarte.",
    "respaldo": {
      "tipo": "Estudio de activación",
      "detalle": "Fue el que más activó la parte frontal del hombro entre cuatro ejercicios, y empató con la elevación lateral en la parte media.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7706677"
    }
  },
  {
    "id": "talones",
    "nombre": "Elevación de talones de pie",
    "sesion": "B",
    "principales": [
      "calves"
    ],
    "ayudan": [],
    "medida": "repeticiones",
    "min": 10,
    "max": 20,
    "porLado": false,
    "descansoSeg": 60,
    "tecnica": [
      "De pie, rodillas estiradas. Usa apoyo si lo necesitas.",
      "Sube lo más alto posible y pausa 1 segundo.",
      "Baja lento."
    ],
    "error": "Rebotar rápido y a medias.",
    "masFacil": "Sin peso, con las manos en la pared.",
    "masDificil": "En el borde de un escalón, a un pie.",
    "respaldo": {
      "tipo": "Ensayo",
      "detalle": "En 12 semanas, hacerlo de pie aumentó el gemelo lateral 12,4 %, contra 1,7 % sentado.",
      "fuente": "https://doi.org/10.3389/fphys.2023.1272106"
    }
  },
  {
    "id": "lateralplancha",
    "nombre": "Plancha lateral",
    "sesion": "B",
    "principales": [
      "obliques"
    ],
    "ayudan": [
      "abs",
      "gluteal",
      "deltoids"
    ],
    "medida": "segundos",
    "min": 15,
    "max": 40,
    "porLado": true,
    "descansoSeg": 60,
    "tecnica": [
      "Codo bajo el hombro, pies juntos.",
      "Sube la cadera hasta quedar en línea recta.",
      "Respira y mantén el pecho abierto."
    ],
    "error": "Dejar caer la cadera o girar hacia el piso.",
    "masFacil": "Con las rodillas dobladas en el piso.",
    "masDificil": "Levanta la pierna de arriba.",
    "respaldo": {
      "tipo": "Revisión de activación",
      "detalle": "Los ejercicios de estabilidad como este son los que más activan el oblicuo interno, según la revisión.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7345922/"
    }
  },
  {
    "id": "perro",
    "nombre": "Perro de caza",
    "sesion": null,
    "principales": [
      "lower-back",
      "gluteal"
    ],
    "ayudan": [
      "abs",
      "obliques",
      "deltoids"
    ],
    "medida": "repeticiones",
    "min": 6,
    "max": 8,
    "porLado": true,
    "descansoSeg": 0,
    "tecnica": [
      "En cuatro apoyos, espalda neutra.",
      "Estira un brazo y la pierna contraria.",
      "Mantén 3 segundos sin girar la cadera."
    ],
    "error": "Levantar tanto la pierna que se arquea la espalda.",
    "masFacil": "Solo la pierna o solo el brazo.",
    "masDificil": "Mantén 8 segundos.",
    "respaldo": {
      "tipo": "Revisión de activación",
      "detalle": "En uno de los estudios de la revisión fue el que más activó el transverso, el músculo profundo del abdomen. La misma revisión avisa que ese músculo está poco estudiado.",
      "fuente": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7345922/"
    }
  }
];

module.exports = { MUSCULOS, EJERCICIOS };
