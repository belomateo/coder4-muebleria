# Coder4 Mueblería

Sistema web de gestión para una mueblería. Incluye inventario, alertas de stock, ventas y comprobantes internos, cobros, clientes, caja y reportes. La interfaz está en español y los importes se muestran en pesos argentinos.

## Cómo abrirlo

Serví la raíz del repositorio con un servidor estático. Por ejemplo, si tenés Python instalado:

```sh
python3 -m http.server 3000
```

Abrí `http://localhost:3000`. También podés descargar `coder4-local.html` y abrirlo en un navegador que permita guardar datos desde archivos locales.

## Datos

La app inicia con un inventario y operaciones de demostración. En **Configuración → Empezar desde cero** podés cargar los datos de tu negocio. Los cambios quedan guardados en el navegador. Usá **Descargar copia** y **Restaurar copia** para hacer respaldos o trasladar tus datos. Los comprobantes son internos y carecen de validez fiscal.

## Desarrollo

La app usa HTML, CSS y JavaScript sin dependencias externas en tiempo de ejecución. Si modificás su código, reconstruí el archivo HTML autocontenido con `python3 generar-version-local.py`.
