import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { Todo } from '@prisma/client';

@Injectable()
export class TodosService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: { completed?: string; search?: string }): Promise<Todo[]> {
    const where: any = {};

    if (query.completed !== undefined) {
      where.completed = query.completed === 'true';
    }

    if (query.search) {
      where.text = { contains: query.search, mode: 'insensitive' };
    }

    return this.prisma.todo.findMany({
      where,
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number): Promise<Todo> {
    const todo = await this.prisma.todo.findUnique({ where: { id } });
    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
    return todo;
  }

  async create(text: string): Promise<Todo> {
    return this.prisma.todo.create({
      data: {
        text,
        time: new Date().toLocaleString(),
      },
    });
  }

  async update(id: number, updateData: Partial<Todo>): Promise<Todo> {
    try {
      return await this.prisma.todo.update({
        where: { id },
        data: updateData,
      });
    } catch {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
  }

  async updateStatus(id: number, completed: boolean): Promise<Todo> {
    return this.update(id, { completed });
  }

  async updateText(id: number, text: string): Promise<Todo> {
    return this.update(id, { text });
  }

  async delete(id: number): Promise<void> {
    try {
      await this.prisma.todo.delete({ where: { id } });
    } catch {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
  }

  async deleteCompleted(): Promise<void> {
    await this.prisma.todo.deleteMany({ where: { completed: true } });
  }

  async deleteAll(): Promise<void> {
    await this.prisma.todo.deleteMany();
  }

  async completeAll(): Promise<void> {
    await this.prisma.todo.updateMany({ data: { completed: true } });
  }

  async activeAll(): Promise<void> {
    await this.prisma.todo.updateMany({ data: { completed: false } });
  }

  async getStats() {
    const total = await this.prisma.todo.count();
    const completed = await this.prisma.todo.count({ where: { completed: true } });
    const active = total - completed;
    return { total, completed, active };
  }
}
