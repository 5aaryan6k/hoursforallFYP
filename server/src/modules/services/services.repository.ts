import { AccountStatus, ServiceStatus, type Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import type { CreateServiceInput, ListServicesQuery, UpdateServiceInput } from "./services.schema.js";

const serviceInclude = {
  category: true,
  provider: {
    select: {
      id: true,
      emailVerified: true,
      profile: {
        select: {
          displayName: true,
          location: true,
          avatarUrl: true,
        },
      },
    },
  },
} satisfies Prisma.ServiceInclude;

export const servicesRepository = {
  listCategories() {
    return prisma.serviceCategory.findMany({
      orderBy: { name: "asc" },
    });
  },

  findCategoryById(id: string) {
    return prisma.serviceCategory.findUnique({ where: { id } });
  },

  async listPublished(query: ListServicesQuery) {
    const where: Prisma.ServiceWhereInput = {
      status: ServiceStatus.PUBLISHED,
      deletedAt: null,
      provider: {
        status: AccountStatus.ACTIVE,
        deletedAt: null,
      },
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      ...(query.minCredits !== undefined || query.maxCredits !== undefined
        ? {
            creditValue: {
              ...(query.minCredits !== undefined ? { gte: query.minCredits } : {}),
              ...(query.maxCredits !== undefined ? { lte: query.maxCredits } : {}),
            },
          }
        : {}),
      ...(query.q
        ? {
            OR: [
              { title: { contains: query.q } },
              { description: { contains: query.q } },
              { requirements: { contains: query.q } },
            ],
          }
        : {}),
    };

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await prisma.$transaction([
      prisma.service.findMany({
        where,
        include: serviceInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit,
      }),
      prisma.service.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  listByProvider(providerId: string) {
    return prisma.service.findMany({
      where: {
        providerId,
        deletedAt: null,
      },
      include: { category: true },
      orderBy: { updatedAt: "desc" },
    });
  },

  findById(id: string) {
    return prisma.service.findFirst({
      where: { id, deletedAt: null },
      include: serviceInclude,
    });
  },

  create(providerId: string, data: CreateServiceInput) {
    return prisma.service.create({
      data: {
        providerId,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        requirements: data.requirements ?? null,
        creditValue: data.creditValue,
        durationMinutes: data.durationMinutes,
        availability: data.availability ?? null,
        status: data.status,
      },
      include: serviceInclude,
    });
  },

  update(id: string, data: UpdateServiceInput) {
    return prisma.service.update({
      where: { id },
      data: {
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.requirements !== undefined ? { requirements: data.requirements ?? null } : {}),
        ...(data.creditValue !== undefined ? { creditValue: data.creditValue } : {}),
        ...(data.durationMinutes !== undefined ? { durationMinutes: data.durationMinutes } : {}),
        ...(data.availability !== undefined ? { availability: data.availability ?? null } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
      },
      include: serviceInclude,
    });
  },

  softDelete(id: string) {
    return prisma.service.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: ServiceStatus.ARCHIVED,
      },
    });
  },
};
