export interface SearchResult {
    id: number;
    name: string;
    slug: string;
    imageUrl?: string;
    type: 'Product' | 'Collection';
    price?: number;
}

export interface GlobalSearchResponse {
    results: SearchResult[];
}
