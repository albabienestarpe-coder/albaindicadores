# Publicar Alba

El informe, sus imágenes y sus CSV son públicos, sin usuario ni contraseña.

Vercel publica la rama main del repositorio conectado con Next.js y npm run build. Dominio: https://indicadores.albabienestar.pe/. No se requieren secretos de autenticación.

Verificar la página principal y /data/prediction/resultados_rentabilidad.csv sin credenciales, las siete pantallas, mapas e imágenes.

El repositorio conserva las fuentes vigentes descritas en csv-schema.md. Las carpetas antiguas data/, out/, .next/, node_modules/ y los archivos .env quedan fuera de Git.

Para servidor Node: npm ci, npm run build y npx next start --hostname 0.0.0.0 --port <puerto>. npm start es una vista local.
