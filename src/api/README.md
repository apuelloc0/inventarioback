# Sistema de Inventario y Cobranzas

Guía de instalación para nuevos desarrolladores del equipo.
Sigue estos pasos en orden para configurar tu entorno de trabajo desde cero.

## 1. Descargar e Instalar Herramientas

Antes de bajar el código, necesitas instalar estos programas en tu computadora:

### A. Visual Studio Code (Editor de Código)
- **Qué es:** El programa donde escribiremos el código.
- **Descarga:** [https://code.visualstudio.com/](https://code.visualstudio.com/)
- **Instalación:** Dale "Siguiente" a todo.

### B. Node.js (Cerebro del Sistema)
- **Qué es:** Permite ejecutar JavaScript fuera del navegador.
- **Descarga:** [https://nodejs.org/](https://nodejs.org/) (Baja la versión **LTS**).
- **Instalación:** Importante marcar la casilla que dice "Add to PATH" si aparece.

### C. Git (Control de Versiones)
- **Qué es:** Para descargar y compartir el código del proyecto.
- **Descarga:** [https://git-scm.com/](https://git-scm.com/)
- **Instalación:** Dale "Siguiente" a todo.

### D. MySQL (Base de Datos)
- **Windows:** Descarga "MySQL Installer" [aquí](https://dev.mysql.com/downloads/installer/). Instala solo "MySQL Server".
- **Mac:** Abre la terminal y escribe `brew install mysql` (si tienes Homebrew) o usa DBngin (más fácil).
- **⚠️ IMPORTANTE:** Durante la instalación te pedirá una contraseña para el usuario `root`. **¡ANÓTALA!** La necesitarás.

### E. DBeaver o HeidiSQL (Para ver la Base de Datos)
- **Descarga:** https://dbeaver.io/ (Funciona en Windows y Mac).

---

## 2. Configurar el Proyecto

1.  **Clonar el repositorio:**
    - Abre una carpeta vacía, clic derecho -> "Git Bash Here" (o terminal).
    - Escribe: `git clone <URL_DEL_GITHUB_DEL_COMPAÑERO>`

2.  **Configurar el Backend (Servidor):**
    - Abre la carpeta del proyecto en VS Code.
    - Abre la terminal en VS Code (`Ctrl + ñ`).
    - Entra a la carpeta back: `cd back`
    - Instala las librerías: `npm install`
    - **Crea un archivo llamado `.env`** dentro de la carpeta `back` y pega esto (poniendo TU contraseña de MySQL):
      ```env
      DB_NAME=sistema_inventario_db
      DB_USER=root
      DB_PASSWORD=TU_CONTRASEÑA_AQUI
      DB_HOST=127.0.0.1
      PORT=3000
      ```

3.  **Configurar el Frontend (Pantalla):**
    - En la terminal, regresa atrás: `cd ..`
    - Entra a la carpeta front: `cd front`
    - Instala las librerías: `npm install`

---

## 3. Arrancar el Sistema

Necesitas tener **dos terminales** abiertas en VS Code (usa el botón `+` en la esquina de la terminal).

**Terminal 1 (Backend):**
```bash
cd back
npm run dev
```
*Debería decir: "Conectado a MySQL exitosamente".*

**Terminal 2 (Frontend):**
```bash
cd front
npm run dev
```
*Abre el link que aparece (ej: http://localhost:5173) en tu navegador.*

---

## 4. Solución de Errores Comunes
- **Error de conexión (ECONNREFUSED):** Revisa que MySQL esté encendido y que la contraseña en el archivo `.env` sea correcta.
- **No reconoce 'npm':** Reinicia la computadora después de instalar Node.js.