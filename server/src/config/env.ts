const defaultCorsOrigins = ['http://localhost:8081', 'http://localhost:8082'];
const configuredCorsOrigins = process.env.CORS_ORIGINS
  ?.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

function readPort(value: string | undefined) {
  if (!value) {
    return 4000;
  }

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  return port;
}

export const config = {
  port: readPort(process.env.PORT),
  corsOrigins:
    configuredCorsOrigins && configuredCorsOrigins.length > 0
      ? configuredCorsOrigins
      : defaultCorsOrigins,
};
