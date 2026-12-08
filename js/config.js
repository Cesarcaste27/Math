/* =========================================================
   CONFIGURACIÓN — edita este archivo para tu grupo.
   ========================================================= */
window.APP_CONFIG = {
  appName: 'Matemáticas Interactivas',
  course: 'Bachillerato · 10th, 11th y 12th',
  /* Cada grupo ve la materia de su grado: 10th → Álgebra, 11th → Trigonometría, 12th → Estadística */

  /* ---- Conexión a Supabase (base de datos en la nube) ----
     Pega aquí los datos de tu proyecto (Supabase → Project Settings → API).
     Si los dejas vacíos, la plataforma funciona en MODO DEMO: los datos se
     guardan solo en el navegador del equipo (útil para probar). */
  supabaseUrl: 'https://pqlkjtkeorrhorefrcir.supabase.co',
  supabaseAnonKey: 'sb_publishable_wZbCd8Sx8O46Lx5Pbo5zvw_7k71faxI',

  /* Grupos que el alumno puede elegir al registrarse (déjalo vacío [] para texto libre) */
  groups: ['10th A', '10th B', '11th A', '11th B', '12th A', '12th B'],

  /* ---- Evaluación ---- */
  examQuestions: 10,      // preguntas por evaluación de unidad
  passingScore: 70,       // % mínimo para aprobar la unidad
  maxExamAttempts: 3,     // intentos por unidad (0 = ilimitados)

  /* ---- Protección anti-capturas ---- */
  protection: {
    enabled: true,
    blurOnFocusLoss: true,  // ocultar contenido al cambiar de ventana/pestaña
    watermark: true,        // marca de agua con nombre y correo del alumno
    blockCopyPaste: true,   // impedir copiar/pegar (evita pegar a una IA)
  },

  /* ---- SOLO MODO DEMO (sin Supabase) ----
     En modo real, el docente y los códigos se administran en Supabase. */
  demo: {
    teacherEmail: 'docente@demo.mx',
    teacherPassword: 'docente123',
    unitCodes: {
      1: 'ALG-U1', 2: 'ALG-U2', 3: 'ALG-U3', 4: 'ALG-U4', 5: 'ALG-U5', 6: 'ALG-U6', 7: 'ALG-U7',
      101: 'TRI-U1', 102: 'TRI-U2', 103: 'TRI-U3', 104: 'TRI-U4', 105: 'TRI-U5', 106: 'TRI-U6', 107: 'TRI-U7', 108: 'TRI-U8',
      201: 'EST-U1', 202: 'EST-U2', 203: 'EST-U3', 204: 'EST-U4', 205: 'EST-U5', 206: 'EST-U6', 207: 'EST-U7',
    },
  },
};
