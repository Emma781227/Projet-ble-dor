import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import 'reflect-metadata';



async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: ['http://localhost:4200'], credentials: true });

  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');

  const url = await app.getUrl();
  console.log(`🚀 API Blé Dor prête sur ${url}`);
}


bootstrap();
