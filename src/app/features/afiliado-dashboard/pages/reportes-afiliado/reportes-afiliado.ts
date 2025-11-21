import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChartConfiguration, ChartOptions } from 'chart.js';
import {ReportesAfiliadoService, ReportesAfiliado,UsoPorTipoItem} from '../../../../core/services/reportes-afiliado.service';

@Component({
  selector: 'app-reportes-afiliado',
  standalone: false,
  templateUrl: './reportes-afiliado.html',
  styleUrl: './reportes-afiliado.scss'
})
export class ReportesAfiliadoComponent implements OnInit {

  loading = true;
  error: string | null = null;

  metricTotalReservas = 0;
  metricHorasReservadas = 0;
  metricRecursosActivos = 0;

  recursosPopulares: ReportesAfiliado['recursosPopulares'] = [];
  usoPorTipo: UsoPorTipoItem[] = [];

  // grafica de la linea
  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Reservas',
        tension: 0.4,
        fill: true,
        pointRadius: 3
      }
    ]
  };

  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } }
  };


  // dona
donutChartData: ChartConfiguration<'doughnut'>['data'] = {
  labels: ['Salas', 'Escritorios', 'Otros'],
  datasets: [
    {
      data: [0, 0, 0],
      backgroundColor: ['#fbbf24', '#8b5cf6', '#22c55e'], 
      hoverBackgroundColor: ['#fbbf24', '#8b5cf6', '#22c55e'],
      borderWidth: 0
    }
  ]
};

donutChartOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '70%',
  plugins: { legend: { display: false } }
};


  constructor(
    private router: Router,
    private reportesService: ReportesAfiliadoService
  ) {}

  ngOnInit(): void {
    this.reportesService.obtenerReportes().subscribe({
      next: rep => this.aplicarReportes(rep),
      error: err => {
        console.error('ERROR reportes:', err);
        this.error = 'No se pudieron cargar los reportes.';
        this.loading = false;
      }
    });
  }

  aplicarReportes(rep: ReportesAfiliado) {
  this.metricTotalReservas = rep.totalReservas;
  this.metricHorasReservadas = rep.horasReservadas;
  this.metricRecursosActivos = rep.recursosActivos;

  this.recursosPopulares = rep.recursosPopulares;
  this.usoPorTipo = rep.usoPorTipo;

  // Linea
  this.lineChartData = {
    labels: rep.tendenciaSemanal.labels,
    datasets: [
      {
        ...this.lineChartData.datasets[0],
        data: rep.tendenciaSemanal.values
      }
    ]
  };
  this.donutChartData.labels = this.usoPorTipo.map(u => u.label);
  this.donutChartData.datasets[0].data = this.usoPorTipo.map(u => u.value);

  this.loading = false;
}


  goBack() {
    this.router.navigate(['/afiliado-dashboard']);
  }
}
