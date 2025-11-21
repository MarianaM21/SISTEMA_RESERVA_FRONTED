import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface ReservaResponseDTO {
  id: number;
  idUsuario: number;
  nombreUsuario: string;
  idEspacio: number;
  nombreEspacio: string;
  fecha: string;   // LocalDateTime -> ISO en JSON
  estado: string;
  mensaje?: string;
}

export interface UsoPorTipoItem {
  label: 'Salas' | 'Escritorios' | 'Otros';
  value: number;   // cantidad de reservas
  percent: number; // porcentaje
}

export interface ReportesAfiliado {
  totalReservas: number;
  horasReservadas: number;
  recursosActivos: number;
  tendenciaSemanal: {
    labels: string[];
    values: number[];
  };
  usoPorTipo: UsoPorTipoItem[];
  recursosPopulares: {
    nombre: string;
    tipo: string;
    tag: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class ReportesAfiliadoService {
 private baseUrl = 'http://localhost:8081/api/reservas'; 

  constructor(private http: HttpClient) {}

  obtenerReportes(): Observable<ReportesAfiliado> {
    return this.http
      .get<ReservaResponseDTO[]>(`${this.baseUrl}/mis-reservas`)
      .pipe(map(reservas => this.calcularReportes(reservas)));
  }

  private calcularReportes(reservas: ReservaResponseDTO[]): ReportesAfiliado {
    const ahora = new Date();

    const totalReservas = reservas.length;

    const recursosUnicos = new Set(reservas.map(r => r.idEspacio));
    const recursosActivos = recursosUnicos.size;

    //1h por reserva 
    const horasReservadas = totalReservas;

    //grafica semanal últimas 5 semanas
    const semanasLabels: string[] = [];
    const semanasValues: number[] = [];

    for (let i = 4; i >= 0; i--) {
      const inicioSemana = new Date(ahora);
      inicioSemana.setDate(ahora.getDate() - i * 7);
      inicioSemana.setHours(0, 0, 0, 0);

      const finSemana = new Date(inicioSemana);
      finSemana.setDate(inicioSemana.getDate() + 7);

      const countSemana = reservas.filter(r => {
        const f = new Date(r.fecha);
        return f >= inicioSemana && f < finSemana;
      }).length;

      semanasLabels.push(`Semana ${5 - i}`);
      semanasValues.push(countSemana);
    }

    // tipo de recurso 
    const contadorTipo = new Map<string, number>();

    const mapearTipoRecurso = (r: ReservaResponseDTO): 'Salas' | 'Escritorios' | 'Otros' => {
      const nombre = (r.nombreEspacio || '').toLowerCase();

      if (nombre.includes('sala')) return 'Salas';
      if (nombre.includes('escritorio') || nombre.includes('desk')) return 'Escritorios';
      return 'Otros';
    };

    reservas.forEach(r => {
      const tipo = mapearTipoRecurso(r);
      contadorTipo.set(tipo, (contadorTipo.get(tipo) || 0) + 1);
    });

    const totalPorTipo =
      Array.from(contadorTipo.values()).reduce((a, b) => a + b, 0) || 1;

    const usoPorTipo: UsoPorTipoItem[] = ['Salas', 'Escritorios', 'Otros'].map(
      label => {
        const value = contadorTipo.get(label) || 0;
        const percent = Math.round((value / totalPorTipo) * 100);
        return { label: label as any, value, percent };
      }
    );

    //Recursos populares
    const contadorRecurso = new Map<
      number,
      { count: number; nombre: string }
    >();

    reservas.forEach(r => {
      const actual = contadorRecurso.get(r.idEspacio) || {
        count: 0,
        nombre: r.nombreEspacio || `Espacio ${r.idEspacio}`
      };
      contadorRecurso.set(r.idEspacio, {
        count: actual.count + 1,
        nombre: actual.nombre
      });
    });

    const recursosPopulares = Array.from(contadorRecurso.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 3)
      .map(([idEspacio, info], i) => ({
        nombre: info.nombre,
        tipo: 'recurso',
        tag:
          i === 0
            ? 'Alta demanda'
            : i === 1
            ? 'Uso constante'
            : 'Reservas puntuales'
      }));

    return {
      totalReservas,
      horasReservadas,
      recursosActivos,
      tendenciaSemanal: {
        labels: semanasLabels,
        values: semanasValues
      },
      usoPorTipo,
      recursosPopulares
    };
  }
}
