import { CACHE_MANAGER } from "@nestjs/cache-manager";
import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { Cache } from "cache-manager";
import { PrismaService } from "../prisma/prisma.service.js";
import type { NegocioDto } from "./negocio.dto.js";

/** Clave de la información del negocio en la caché. HU-32 la invalida al editar. */
export const NEGOCIO_CACHE_KEY = "negocio";

/** La información del negocio casi no cambia: un minuto evita ir a la base en cada visita. */
export const NEGOCIO_CACHE_TTL_MS = 60_000;

@Injectable()
export class NegocioService {
  private readonly logger = new Logger(NegocioService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  /** HU-01: información pública del negocio, desde la caché si está fresca. */
  async obtener(): Promise<NegocioDto> {
    const enCache = await this.cache.get<NegocioDto>(NEGOCIO_CACHE_KEY);
    if (enCache) return enCache;

    const negocio = await this.leerDeLaBase();
    if (!negocio) {
      throw new NotFoundException({
        statusCode: 404,
        error: "NOT_FOUND",
        message: "La información del negocio todavía no está registrada.",
      });
    }

    await this.cache.set(NEGOCIO_CACHE_KEY, negocio, NEGOCIO_CACHE_TTL_MS);
    return negocio;
  }

  private async leerDeLaBase(): Promise<NegocioDto | null> {
    try {
      // Rol anon: la política RLS de la tabla solo le permite leer.
      const db = await this.prisma.forAnon();
      return await db.orm.public.Negocio.select(
        "nombre",
        "descripcion",
        "direccion",
        "telefono",
        "whatsapp",
        "correo",
        "horario",
        "instagram_url",
        "facebook_url",
      )
        .orderBy((negocio) => negocio.negocio_id.asc())
        .first();
    } catch (error) {
      this.logger.error(
        "No se pudo leer la información del negocio.",
        error instanceof Error ? error.stack : String(error),
      );
      throw new ServiceUnavailableException({
        statusCode: 503,
        error: "SERVICE_UNAVAILABLE",
        message: "La información del negocio no está disponible en este momento.",
      });
    }
  }
}
