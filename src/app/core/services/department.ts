import { Service } from '@angular/core';
import { DEPARTMENTS } from '../data/mock-data';
import { nextId, persisted } from '../data/persisted';
import { Department } from '../models/models';

@Service()
export class DepartmentService {
  readonly departments = persisted<Department>('departments', DEPARTMENTS);

  byId(id: number) {
    return this.departments().find((d) => d.id === id);
  }

  nameOf(id: number) {
    return this.byId(id)?.name ?? 'Unknown';
  }

  save(value: Pick<Department, 'name' | 'description'>, id?: number) {
    if (id) {
      this.departments.update((l) => l.map((d) => (d.id === id ? { ...d, ...value } : d)));
    } else {
      this.departments.update((l) => [
        ...l,
        { id: nextId(l), ...value, tone: 't-jade', icon: 'M5 4h14v16H5zM9 4v16M9 9h6' },
      ]);
    }
  }

  remove(id: number) {
    this.departments.update((l) => l.filter((d) => d.id !== id));
  }
}
