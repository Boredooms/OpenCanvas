import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ParseService } from './parse.service';
import { ParseRequestDto } from './dto/parse-request.dto';

@Controller('parse')
export class ParseController {
    constructor(private readonly parseService: ParseService) { }

    @Post()
    @HttpCode(HttpStatus.OK)
    async parse(@Body() dto: ParseRequestDto) {
        return this.parseService.parse(dto.text);
    }
}
