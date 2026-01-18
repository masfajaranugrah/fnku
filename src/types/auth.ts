export interface RegisterForm{
    id: string,
    firstName : string,
    lastName: string,
    email : string,
    password: string,
    verificationEmailToken: string
}


export interface ApiResponse<T>{
    success: boolean,
    data?: T,
    verificationEmailToken?: string,
    error? : {
        message: string,
        status: string
    }
}