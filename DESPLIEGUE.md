# Despliegue

## Web (Vercel)

- Proyecto de Vercel conectado a este repositorio; publica la rama **`main`** (Gitflow: lo que llega a `main` es lo entregado).
- Variable de entorno en Vercel: `VITE_API_URL=https://sryo2aykke.execute-api.us-east-1.amazonaws.com/api`.
- Cada push a `main` publica una versión nueva en 1–2 minutos: https://proyecto-fullstack-ii-react-5rbp.vercel.app

## Backend (AWS EC2)

| Pieza | Configuración |
|---|---|
| EC2 | Amazon Linux 2023, t3.small, IP elástica `44.197.104.170`, rol `LabInstanceProfile` |
| Servicio | `systemd` → `fs2-api` (Java 21, puerto 8080), arranca solo al encender el laboratorio |
| Código | `/opt/fs2-api` (rama `feature/api`) |
| Secretos | `/opt/fs2-api/.env` (Cognito, contraseña de Supabase, bucket S3). **No** están en GitHub. |
| API Gateway | HTTP API `fs2-api-gateway`, ruta `ANY /api/{proxy+}` → `http://44.197.104.170:8080/api/{proxy}` |
| Cognito | User Pool `us-east-1_WGai4zjkT`, grupos `CLIENTE`, `VENDEDOR` y `Admin` |
| S3 | Bucket privado `fs2-api-fotos-<cuenta>` para las fotos |

### Actualizar el backend
En AWS → EC2 → instancia `fs2-api` → **Conectar** (EC2 Instance Connect):
```bash
cd /opt/fs2-api
sudo git pull origin feature/api
sudo bash gradlew bootJar -x test --no-daemon -q
sudo cp build/libs/cursos-0.0.1-SNAPSHOT.jar app.jar
sudo systemctl restart fs2-api
curl -s localhost:8080/api/health        # debe responder "UP"
```
> Se usa `bash gradlew` porque al subir desde Windows el archivo puede perder el permiso de ejecución.

### Crear la cuenta Admin
Las cuentas admin no se crean desde la página: en Cognito → User pool → Users, elegir la cuenta → **Add user to group** → `Admin`.
La persona debe cerrar sesión y volver a entrar.

## Laboratorio de AWS Academy
- **Start Lab** enciende el EC2; el backend arranca solo y la IP no cambia.
- El laboratorio se apaga a las 4 horas.
