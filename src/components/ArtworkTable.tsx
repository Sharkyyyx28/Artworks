import React, { useState, useEffect, useRef } from 'react';
import { DataTable, type DataTablePageEvent, type DataTableSelectionMultipleChangeEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import { InputNumber, type InputNumberValueChangeEvent } from 'primereact/inputnumber';
import { fetchArtworks } from '../api/artworks';
import type { Artwork } from '../types';

export const ArtworkTable: React.FC = () => {

    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [totalRecords, setTotalRecords] = useState<number>(0);

    const [lazyParams, setLazyParams] = useState({ first: 0, rows: 12, page: 1 });
    

    const [rowSelection, setRowSelection] = useState<Artwork[]>([]);
    

    const [customSelectionCount, setCustomSelectionCount] = useState<number>(0);
    const op = useRef<OverlayPanel>(null);
    const [tempSelectValue, setTempSelectValue] = useState<number | null>(null);


    const userDeselectedIds = useRef<Set<number>>(new Set());


    useEffect(() => {
        loadData(lazyParams.page);
    }, [lazyParams.page]);

    const loadData = async (page: number) => {
        setLoading(true);
        try {
            const data = await fetchArtworks(page, lazyParams.rows);

            setArtworks(data.data);
            setTotalRecords(data.pagination.total);
            const pagination = data.pagination;
            
            if (customSelectionCount > 0) {
                const newItems: Artwork[] = [];
                
                data.data.forEach((row: Artwork, index: number) => {
                    const globalIndex = (pagination.current_page - 1) * pagination.limit + index;
                    
                    if (globalIndex < customSelectionCount && !userDeselectedIds.current.has(row.id)) {
                        newItems.push(row);
                    }
                });

                setRowSelection(prev => {
                    const currentIds = new Set(prev.map(p => p.id));
                    const toAdd = newItems.filter(item => !currentIds.has(item.id));
                    return toAdd.length > 0 ? [...prev, ...toAdd] : prev;
                });
            }
        } catch (error) {
        } finally {
            setLoading(false);
        }
    };

    const onPageChange = (event: DataTablePageEvent) => {
        setLazyParams({
            first: event.first,
            rows: event.rows,
            page: (event.page || 0) + 1
        });
    };

    const onSelectionChange = (e: DataTableSelectionMultipleChangeEvent<Artwork[]>) => {
        const value = e.value;
        const currentIds = new Set(value.map(a => a.id));
        const prevIds = new Set(rowSelection.map((a: Artwork) => a.id));

        rowSelection.forEach((item: Artwork) => {
            if (!currentIds.has(item.id)) {
                userDeselectedIds.current.add(item.id);
            }
        });

        value.forEach((item: Artwork) => {
             if (!prevIds.has(item.id)) {
                 userDeselectedIds.current.delete(item.id);
             }
        });

        setRowSelection(value);
    };

    const handleCustomSubmit = () => {
        if (tempSelectValue && tempSelectValue > 0) {
            setCustomSelectionCount(tempSelectValue);
            userDeselectedIds.current.clear(); 
            
            const newSelection = [...rowSelection];
            const currentIds = new Set(newSelection.map(a => a.id));
            const currentPage = lazyParams.page;
            const limit = lazyParams.rows;

            artworks.forEach((row, index) => {
                 const globalIndex = (currentPage - 1) * limit + index;
                 if (globalIndex < tempSelectValue) {
                     if (!currentIds.has(row.id)) {
                         newSelection.push(row);
                         currentIds.add(row.id);
                     }
                 }
            });
            
            setRowSelection(newSelection);
            op.current?.hide();
        }
    };

    const headerTemplate = (
        <div className="flex align-items-center justify-content-center">
            <Button 
                icon="pi pi-chevron-down" 
                className="p-button-text p-button-rounded p-button-secondary"
                onClick={(e) => op.current?.toggle(e)}
                tooltip="Select options"
                tooltipOptions={{ position: 'bottom' }}
            />
            <OverlayPanel ref={op} showCloseIcon className="custom-overlay">
                <div className="p-3 w-16rem">
                    <p className="m-0 mb-2 font-medium text-color-secondary">Select Custom Amount</p>
                    <InputNumber 
                        value={tempSelectValue} 
                        onValueChange={(e: InputNumberValueChangeEvent) => setTempSelectValue(e.value || null)} 
                        placeholder="Ex: 50"
                        className="w-full mb-3"
                        inputClassName="w-full"
                    />
                    <div className='flex justify-content-end'>
                        <Button label="Apply" onClick={handleCustomSubmit} size="small" className="w-full"/>
                    </div>
                </div>
            </OverlayPanel>
        </div>
    );

    return (
        <div className="p-4 bg-blue-50 min-h-screen">
             <div className="modern-card">
                <div className="text-center mb-5">
                    <h2 className="app-title">Artworks Collection</h2>
                    <p className="app-subtitle">Curated pieces from the Art Institute of Chicago</p>
                </div>
                
                <DataTable
                    value={artworks}
                    lazy
                    dataKey="id"
                    paginator
                    first={lazyParams.first}
                    rows={lazyParams.rows}
                    totalRecords={totalRecords}
                    onPage={onPageChange}
                    loading={loading}
                    selection={rowSelection}
                    onSelectionChange={onSelectionChange}
                    selectionMode="checkbox"
                    stripedRows
                    showGridlines={false}
                    size="normal"
                    className="p-datatable-sm"
                >
                    <Column selectionMode="multiple" headerStyle={{ width: '3rem' }}></Column>
                    
                    <Column 
                        header={headerTemplate}
                        headerStyle={{ width: '4rem', textAlign: 'center' }} 
                        bodyStyle={{ textAlign: 'center' }}
                    />
                    
                    <Column field="title" header="Title" sortable style={{ fontWeight: '500' }}></Column>
                    <Column field="place_of_origin" header="Origin" sortable></Column>
                    <Column field="artist_display" header="Artist" sortable></Column>
                    <Column field="inscriptions" header="Inscriptions" style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}></Column>
                    <Column field="date_start" header="Start" sortable style={{ width: '100px' }}></Column>
                    <Column field="date_end" header="End" sortable style={{ width: '100px' }}></Column>
                </DataTable>
            </div>
        </div>
    );
};
