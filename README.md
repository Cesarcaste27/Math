# 🧮 Matemáticas Interactivas (10th, 11th y 12th)

Plataforma web para tres materias. Cada alumno ve **solo la materia de su grupo**:

🌐 **Página:** https://cesarcaste27.github.io/math/

| Grupos | Materia | Unidades | Códigos demo |
|---|---|---|---|
| 10th A, 10th B | Introducción al Álgebra | 7 | ALG-U1 … ALG-U7 |
| 11th A, 11th B | Trigonometría y Geometría Analítica | 8 | TRI-U1 … TRI-U8 |
| 12th A, 12th B | Pensamiento Estadístico y Probabilístico | 7 | EST-U1 … EST-U7 |

En el panel docente eliges la materia con los botones de arriba (alumnos, códigos y alertas se filtran por materia).

- Cada unidad tiene **teoría** de cada tema, **práctica ilimitada** y una **evaluación** por unidad.
- **Ejercicios aleatorios:** cada alumno recibe números distintos. Las respuestas algebraicas (por ejemplo `3x^2y - 5x`) se revisan por **equivalencia matemática**. La plataforma también detecta si falta reducir, desarrollar o factorizar por completo.
- **Candados por unidad:** el alumno desbloquea cada unidad con el código que le comparte el docente.
- **Tiempo medido:** se registra cuánto tarda el alumno en contestar cada evaluación y cuánto tiempo estudia en la unidad. El cronómetro sigue corriendo aunque se recargue la página.
- **Registro de alumnos** y **panel docente** con el avance de todo el grupo, exportable a Excel (CSV).
- **Protección contra capturas.** La plataforma bloquea copiar y pegar, muestra una marca de agua y deja un registro de intentos. Para tomar una captura, el alumno necesita un **código de un solo uso** que genera el docente.
- **Calculadora** integrada (flotante y arrastrable) con sen, cos, tan, sus inversas, log, ln, factorial y modo grados/radianes.

> **¿Ya tenías la versión anterior (solo Álgebra) en Supabase?** Abre *SQL Editor* en Supabase, pega el contenido de `supabase/actualizacion-3-materias.sql` y pulsa **Run**. Con eso la base de datos acepta las unidades de 11th y 12th y crea sus códigos.

---

## 🚀 Puesta en marcha (unos 15 minutos, todo gratis)

### Paso 1: Crea la base de datos en Supabase

1. Entra a <https://supabase.com>, crea una cuenta y luego un **New project**. Anota la contraseña.
2. En el proyecto, abre **SQL Editor → New query**.
3. Abre el archivo [`supabase/schema.sql`](supabase/schema.sql). **Cambia `tu-correo@ejemplo.com` por tu correo** (con ese correo serás docente). Pega todo el archivo y pulsa **Run**.
4. Ve a **Authentication → Sign In / Providers → Email** y **desactiva "Confirm email"**. Así los alumnos entran sin tener que confirmar su correo. Si prefieres que lo confirmen, déjalo activado.
5. Ve a **Project Settings → API** y copia:
   - **Project URL** (algo como `https://abcd1234.supabase.co`)
   - La **anon public key**. Es pública y puede ir en la página; la seguridad la dan las reglas del paso 3.

### Paso 2: Conecta la página

Edita [`js/config.js`](js/config.js) y pega los dos valores:

```js
supabaseUrl: 'https://abcd1234.supabase.co',
supabaseAnonKey: 'eyJhbGciOi...',
```

En ese mismo archivo puedes cambiar los **grupos**, el número de preguntas, la calificación mínima y los intentos permitidos.

### Paso 3: Publica en GitHub Pages

1. En GitHub, abre el repositorio y ve a **Settings → Pages**.
2. Si el repositorio es privado, primero hazlo público (Settings → Danger Zone → Change visibility).
3. En **Source**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`. Cada vez que se actualice `main`, la página se publica sola en
   `https://<tu-usuario>.github.io/<repositorio>/`.

### Paso 4: Entra como docente

Regístrate en la plataforma con **el mismo correo** que pusiste en el `schema.sql`. Verás el **Panel docente**.
> Si te registraste antes de ejecutar el SQL, corre la línea final del `schema.sql` (`update public.profiles set role = 'teacher' ...`).

---

## 👩‍🏫 Uso del panel docente

| Pestaña | Para qué sirve |
|---|---|
| **👥 Alumnos** | Tabla con la mejor calificación, el tiempo y los intentos por unidad. Puedes filtrar por grupo, buscar y **exportar a Excel**. Al hacer clic en un alumno ves su historial, puedes desbloquear o bloquear unidades y eliminar intentos (eso le devuelve el intento). |
| **🔑 Códigos de unidad** | Ver, cambiar o generar el código de cada unidad. También puedes **abrir una unidad a un grupo completo** sin código. |
| **📸 Permisos de captura** | Generar códigos de **un solo uso**. El alumno lo escribe en el botón 📸 y puede tomar capturas durante los segundos que elijas. Aquí ves quién usó cada código y cuándo. |
| **🚨 Alertas** | Registro de intentos de captura, copiar o pegar, cambios de ventana durante una evaluación, códigos incorrectos, etc. |

## 🧑‍🎓 Flujo del alumno

1. Se registra con su nombre, grupo, correo y contraseña.
2. Abre una unidad 🔒 y escribe el código que le diste.
3. Lee la **Teoría**, resuelve ejercicios en **Práctica** (con pistas y soluciones) y presenta la **Evaluación** (10 preguntas, cronometrada, 3 intentos por defecto).
4. En **Mi progreso** ve sus calificaciones, sus tiempos y su avance.

Para escribir respuestas: `^` para exponentes (`3x^2y`), `/` para fracciones y paréntesis para factorizar (`(x+2)(x-3)`). Cada respuesta tiene botones de ayuda y vista previa.

---

## 🔒 Sobre la protección contra capturas (importante)

**Ninguna página web puede impedir al 100 % una captura de pantalla.** El sistema operativo y el celular están fuera del control del navegador, y además siempre se puede tomar una foto con otro teléfono. Por eso la plataforma combina **disuasión y detección**:

- Oculta el contenido cuando la ventana pierde el foco. La herramienta Recortes de Windows (`Win+Shift+S`) y muchas apps de captura toman el foco antes de capturar.
- Intercepta `Impr Pant`, `Cmd+Shift+3/4/5`, `Ctrl+P`, `Ctrl+S` y borra el portapapeles.
- Bloquea copiar, pegar en las respuestas, clic derecho, arrastrar e imprimir. Así no se puede **pegar la pregunta en una IA**.
- Pone una **marca de agua** con el nombre, el correo y la hora del alumno. Si circula una captura o una foto, se sabe de quién es.
- **Registra cada intento** para que lo veas en *Alertas*.
- Cada alumno recibe **preguntas distintas**, así que compartir respuestas no sirve.

En celulares las capturas del sistema no se pueden detectar. Ahí la protección depende de la marca de agua y de las preguntas únicas.

---

## 🧪 Modo demo

Si `supabaseUrl` está vacío, la plataforma funciona en **modo demo**: los datos se guardan solo en el navegador. Sirve para probarla:

- Docente: `docente@demo.mx` / `docente123`
- Códigos de unidad: `ALG-U1` … `ALG-U7`

Para probarla en tu computadora:

```bash
python3 -m http.server 8000
```

Luego abre <http://localhost:8000>.

## 🗂️ Estructura

```
index.html            Página principal
css/styles.css        Diseño
js/config.js          ⚙️ Configuración (Supabase, grupos, evaluación)
js/content.js         📚 Teoría y generadores de ejercicios de las 7 unidades
js/mathengine.js      Motor que revisa respuestas algebraicas
js/app.js             App del alumno (unidades, práctica, evaluación, progreso)
js/teacher.js         Panel docente
js/protection.js      Protección contra capturas y copia
js/calculator.js      Calculadora
js/db.js              Conexión a Supabase / modo demo
supabase/schema.sql   Base de datos y reglas de seguridad
tests/                Prueba automática de los generadores (node tests/generadores.test.js)
```

Para **editar la teoría o los ejercicios**, modifica `js/content.js`. Cada tema tiene un `theory` (texto, donde `[[3x^2]]` se muestra como fórmula) y un `gen()` que crea ejercicios al azar.
