import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import axios from 'axios';

import 'primereact/resources/themes/lara-light-blue/theme.css';  
import 'primereact/resources/primereact.min.css';  
import 'primeicons/primeicons.css';

interface Product {
  id?: string;
  title?: string;
  place_of_origin?: string;
  artist_display?: string;
  inscriptions?: string;
  date_start?: string;
  date_end?: string;
}

const App = () => {
  const [products, setProducts] = useState<Product[]>([]);
  
  const [selectedRowsByPage, setSelectedRowsByPage] = useState<{ [key: number]: Product[] }>({});
  
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const op = useRef(null);

  const rows = 12;
  const totalPages = 4;
  const totalRecords = totalPages * rows;


  const fetchData = async (pageNumber: number) => {
    try {
      setLoading(true);
      const res = await axios.get(
        `https://api.artic.edu/api/v1/artworks?page=${pageNumber}`
      );
      const data: Product[] = res.data.data;
      setProducts(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

 
  useEffect(() => {
    fetchData(page);
  }, [page]);

  
  const onPageChange = (e:any) => {
    const newPage = e.page + 1;
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  
  const onSelectionChange = (rows: Product[]) => {
    setSelectedRowsByPage(prev => ({
      ...prev,
      [page]: rows
    }));
  };
  

  const titleHeaderTemplate = (
    <div className="flex align-items-center gap-2">
      <Button
        icon="pi pi-pencil"
        text
        rounded
        severity="secondary"
        size="small"
        onClick={(e) => op.current?.toggle(e)}
      />
      <OverlayPanel ref={op}>
        <div className="p-2" style={{ width: '200px' }}>
          <input
            type="number"
            placeholder="select rows....."
            className="p-inputtext p-component w-full"
          />
        </div>
      </OverlayPanel>
      <span> Title</span>
      
      
    </div>
  );

  return (
    <div className="card">
      <DataTable
        value={products}
        selectionMode="multiple"
        selection={selectedRowsByPage[page] || []} 
        onSelectionChange={(e) => onSelectionChange(e.value as Product[])}
        dataKey="id"
        tableStyle={{ minWidth: '50rem' }}
        paginator
        lazy
        rows={rows}
        totalRecords={totalRecords}
        first={(page - 1) * rows}
        onPage={onPageChange}
        loading={loading}
        pageLinkSize={4}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
      >
        <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
        <Column field="title" header={titleHeaderTemplate} />
        <Column field="place_of_origin" header="Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>
    </div>
  );
};

export default App;
