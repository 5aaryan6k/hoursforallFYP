import { ForbiddenError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { servicesRepository } from "./services.repository.js";
import type { CreateServiceInput, ListServicesQuery, UpdateServiceInput } from "./services.schema.js";

export const servicesService = {
  listCategories() {
    return servicesRepository.listCategories();
  },

  listPublished(query: ListServicesQuery) {
    return servicesRepository.listPublished(query);
  },

  listMine(providerId: string) {
    return servicesRepository.listByProvider(providerId);
  },

  async getById(id: string) {
    const service = await servicesRepository.findById(id);
    if (!service) {
      throw new NotFoundError("Service not found");
    }
    return service;
  },

  async create(providerId: string, input: CreateServiceInput) {
    const category = await servicesRepository.findCategoryById(input.categoryId);
    if (!category) {
      throw new ValidationError("Selected category does not exist");
    }
    return servicesRepository.create(providerId, input);
  },

  async update(id: string, providerId: string, input: UpdateServiceInput) {
    const existing = await servicesRepository.findById(id);
    if (!existing) {
      throw new NotFoundError("Service not found");
    }
    if (existing.providerId !== providerId) {
      throw new ForbiddenError("You can only edit your own services");
    }
    if (input.categoryId) {
      const category = await servicesRepository.findCategoryById(input.categoryId);
      if (!category) {
        throw new ValidationError("Selected category does not exist");
      }
    }
    return servicesRepository.update(id, input);
  },

  async remove(id: string, providerId: string) {
    const existing = await servicesRepository.findById(id);
    if (!existing) {
      throw new NotFoundError("Service not found");
    }
    if (existing.providerId !== providerId) {
      throw new ForbiddenError("You can only delete your own services");
    }
    await servicesRepository.softDelete(id);
  },
};
