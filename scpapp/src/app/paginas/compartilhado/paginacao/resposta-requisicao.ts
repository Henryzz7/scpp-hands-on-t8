type Page = {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
}

export type RespostaRequisicao<T> = {
    content: T[];
    page: Page;
}
