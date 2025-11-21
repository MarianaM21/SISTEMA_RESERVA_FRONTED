import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EspaciosService } from '../../../../core/services/espacios.service';
import { Espacio } from '../../../../core/models/espacio.model';

type CategoriaFiltro = 'TODOS' | 'SALAS' | 'ESCRITORIOS' | 'PROYECTORES';

@Component({
  selector: 'app-recursos',
  standalone: false,
  templateUrl: './recursos.html',
  styleUrls: ['./recursos.scss'],
})
export class RecursosComponent implements OnInit {
  espacios: Espacio[] = [];
  loading = false;
  error: string | null = null;

  selectedCategory: CategoriaFiltro = 'TODOS';
  searchTerm = '';

  constructor(
    private espaciosService: EspaciosService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarEspacios();
  }

  cargarEspacios(): void {
    this.loading = true;
    this.error = null;

    this.espaciosService.listar().subscribe({
      next: (data) => {
        this.espacios = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando espacios', err);
        this.error = 'No se pudieron cargar los espacios.';
        this.loading = false;
      },
    });
  }

  normalizeEstado(estado: string): string {
    if (!estado) return 'Desconocido';
    const e = estado.trim().toLowerCase();

    if (e.includes('dispon')) return 'Disponible';
    if (e.includes('ocup') || e.includes('activo')) return 'Ocupado';
    if (e.includes('cancel')) return 'Cancelado';

    return estado;
  }

  onCategoryChange(categoria: CategoriaFiltro): void {
    this.selectedCategory = categoria;
  }

  onSearch(term: string): void {
    this.searchTerm = term.toLowerCase().trim();
  }

  private perteneceCategoria(espacio: Espacio): boolean {
    const tipo = (espacio.tipo || '').toLowerCase();

    switch (this.selectedCategory) {
      case 'SALAS':
        return tipo.includes('reun') || tipo.includes('sala') || tipo.includes('conf');

      case 'ESCRITORIOS':
        return tipo.includes('escr');

      case 'PROYECTORES':
        return (
          tipo.includes('proy') ||
          espacio.nombre?.toLowerCase().includes('proy')
        );

      case 'TODOS':
      default:
        return true;
    }
  }

  private cumpleBusqueda(espacio: Espacio): boolean {
    if (!this.searchTerm) return true;

    const texto = (
      `${espacio.nombre || ''} ${espacio.tipo || ''} ${espacio.capacidad ?? ''}`
    ).toLowerCase();

    return texto.includes(this.searchTerm);
  }

  get espaciosFiltrados(): Espacio[] {
    return this.espacios
      .filter((e) => (e.capacidad ?? 0) > 0)
      .filter((e) => this.perteneceCategoria(e))
      .filter((e) => this.cumpleBusqueda(e));
  }

  viewDetail(id: number): void {
    this.router.navigate(['/afiliado-dashboard/recursos', id]);
  }

  getCaracteristicasArray(espacio: Espacio): string[] {
    if (!espacio.caracteristicas) return [];
    return espacio.caracteristicas
      .split(',')
      .map(c => c.trim())
      .filter(c => !!c);
  }

  //volver al dashboard
  goToDashboard(): void {
    this.router.navigate(['/afiliado-dashboard']);
  }
}
