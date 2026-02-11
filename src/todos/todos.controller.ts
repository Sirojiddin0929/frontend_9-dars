
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import { TodosService } from './todos.service';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBody } from '@nestjs/swagger';

class CreateTodoDto {
  text: string;
}

class UpdateTodoDto {
  text?: string;
  completed?: boolean;
}

@ApiTags('todos')
@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  @ApiOperation({ summary: 'Get all todos' })
  @ApiQuery({ name: 'completed', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  async findAll(@Query() query: { completed?: string; search?: string }) {
    return this.todosService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get todo statistics' })
  async getStats() {
    return this.todosService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific todo by ID' })
  async findOne(@Param('id') id: string) {
    return this.todosService.findOne(+id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new todo' })
  @ApiBody({ schema: { type: 'object', properties: { text: { type: 'string' } } } })
  async create(@Body() createTodoDto: CreateTodoDto) {
    return this.todosService.create(createTodoDto.text);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an entire todo' })
  async update(@Param('id') id: string, @Body() updateTodoDto: UpdateTodoDto) {
    return this.todosService.update(+id, updateTodoDto);
  }

  @Patch('complete-all')
  @ApiOperation({ summary: 'Mark all todos as completed' })
  async completeAll() {
    return this.todosService.completeAll();
  }

  @Patch('active-all')
  @ApiOperation({ summary: 'Mark all todos as active' })
  async activeAll() {
    return this.todosService.activeAll();
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update todo completion status' })
  @ApiBody({ schema: { type: 'object', properties: { completed: { type: 'boolean' } } } })
  async updateStatus(
    @Param('id') id: string,
    @Body('completed') completed: boolean,
  ) {
    return this.todosService.updateStatus(+id, completed);
  }

  @Patch(':id/text')
  @ApiOperation({ summary: 'Update todo text' })
  @ApiBody({ schema: { type: 'object', properties: { text: { type: 'string' } } } })
  async updateText(@Param('id') id: string, @Body('text') text: string) {
    return this.todosService.updateText(+id, text);
  }

  @Delete('completed')
  @ApiOperation({ summary: 'Delete all completed todos' })
  async deleteCompleted() {
    return this.todosService.deleteCompleted();
  }

  @Delete('all')
  @ApiOperation({ summary: 'Delete all todos' })
  async deleteAll() {
    return this.todosService.deleteAll();
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a todo by ID' })
  async remove(@Param('id') id: string) {
    return this.todosService.delete(+id);
  }
}
