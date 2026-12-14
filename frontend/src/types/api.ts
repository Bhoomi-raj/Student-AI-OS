
export interface ValidationError {

    loc: (string | number)[];

    msg: string;

    type: string;

}


export interface ApiErrorResponse {

    success?: boolean;

    detail: string | ValidationError[];

    error_code?: string;

    request_id?: string | null;

}


export interface ApiError {

    message: string;

    status: number;

    errorCode?: string;

    requestId?: string;

    validationErrors?: ValidationError[];

}


export interface MessageResponse {

    message: string;

}


export interface PaginatedResponse<T> {

    items: T[];

    total: number;

    page: number;

    page_size: number;

    total_pages: number;

}
