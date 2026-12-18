# CV Express IA

Actúa como un desarrollador web experto. Crea una aplicación web moderna y profesional en español llamada 'CV Express IA' para generar currículums con inteligencia artificial. El flujo debe ser el siguiente:
1. Pantalla de inicio limpia con un botón 'Crear mi CV ahora'.
2. Un formulario dividido en 4 pasos: Datos personales (nombre, teléfono, email, ciudad, puesto deseado), Experiencia laboral, Educación y Habilidades.
3. Un botón 'Generar CV con IA' que tome los datos crudos del usuario, los envíe a la API de Google Gemini (usando una variable de entorno GEMINI_API_KEY) y devuelva los textos redactados de forma profesional, persuasiva y orientada a logros.
4. Mostrar una vista previa del CV en pantalla con un diseño minimalista en formato A4, pero superponiendo una marca de agua semitransparente que diga 'VISTA PREVIA' y bloqueando la selección de texto.
5. Debajo de la vista previa, colocar un botón destacado que diga 'Descargar PDF sin marca de agua' con un precio único.
6. Al hacer clic en descargar, conectar con la API de Checkout Pro de Mercado Pago (usando una variable MP_ACCESS_TOKEN) para cobrar ese monto único. Cuando el pago sea aprobado y el usuario regrese a la web, habilitar automáticamente la descarga del archivo PDF limpio."

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3e9017b4-abef-4f3a-824c-31cda8b7b47a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
