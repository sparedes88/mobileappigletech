export interface User {
    /**
 * @deprecated idIglesia is a deprecated field. Please start to use idOrganization instead.
 */
    idIglesia: number;
    idOrganization: number;
    /**
 * @deprecated idUsuario is a deprecated field. Please start to use idUser instead.
 */
    idUsuario: number;
    idUser: number;
    cellphone: string;
    email: string;
    expiration_sso_login: string;
    login_token: string;
    sso_login_code: string;
    user_type_id?: number;
    user_type?: string;
    is_superuser: boolean;

    first_name: string;
    last_name: string;

    profile: any;
    summary: { [key: string]: any };
}