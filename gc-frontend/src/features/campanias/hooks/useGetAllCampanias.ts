// import { useState, useEffect } from 'react';
// import { getAll } from '@/services/campanias'; // tu función apiClient
// import type { ApiResponse, CampaniasParams } from '@/types/campanias';

// interface Campania {
//   id: number;
//   nombre: string;
//   estado: string;
//   total_emails: number;
//   // ... otros campos
// }

// const useCampanias = (initialParams: CampaniasParams = { per_page: 50, page: 1 }) => {
//   const [data, setData] = useState<Campania[]>([]);
//   const [meta, setMeta] = useState<Meta | null>(null);
//   const [links, setLinks] = useState<Links | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const fetchCampanias = async (params: CampaniasParams) => {
//     try {
//       setLoading(true);
//       setError(null);

//       const response = await getAll(params);

//       if (response.data.success) {
//         setData(response.data.data);
//         setMeta(response.data.meta);
//         setLinks(response.data.links);
//       } else {
//         setError('Error al cargar las campañas');
//       }
//     } catch (err) {
//       setError('Error de conexión');
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchCampanias(initialParams);
//   }, []);

//   return {
//     data,
//     meta,
//     links,
//     loading,
//     error,
//     refetch: fetchCampanias,
//   };
// };