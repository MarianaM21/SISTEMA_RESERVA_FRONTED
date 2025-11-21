export interface ReservaDTO {
  id_reserva?: number;
  usuarioId: number;
  espacioId: number;
  fecha: string;  //'YYYY-MM-DDTHH:mm:ss'
  estado: string;
}

export interface ReservaResponseDTO {
  id: number;
  idUsuario: number;
  nombreUsuario: string;
  idEspacio: number;
  nombreEspacio: string;
  fecha: string;
  estado: string;
  mensaje?: string;
}
