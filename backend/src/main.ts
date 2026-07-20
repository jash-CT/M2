import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  // Validate and parse CORS origins with secure defaults
  const rawCorsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  
  // Reject dangerous wildcard configurations
  if (rawCorsOrigin.trim() === '*') {
    console.error('FATAL: CORS_ORIGIN cannot be "*" when credentials are enabled');
    process.exit(1);
  }
 
  // Parse and validate allowed origins
  const allowedOrigins = rawCorsOrigin.split(',').map(o => o.trim()).filter(o => o.length > 0);
 
  console.log('CORS configuration:', { allowedOrigins, credentialsEnabled: true });
 
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.enableCors({
    origin: (origin, callback) => {
      // Allow same-origin requests (no Origin header)
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  });

  const config = new DocumentBuilder()
    .setTitle('Healthcare Coordination API')
    .setDescription('Patient intake, EHR, referrals, scheduling, billing, clinical reporting')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger docs: http://localhost:${port}/docs`);
}
bootstrap();
