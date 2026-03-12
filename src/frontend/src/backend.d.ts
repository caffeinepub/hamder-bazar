import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface ProductListing {
    id: bigint;
    status: ProductStatus;
    title: string;
    sellerPhone: string;
    description: string;
    seller: Principal;
    sellerLocation: string;
    timestamp: bigint;
    category: Category;
    image: ExternalBlob;
    price: bigint;
}
export interface UserProfile {
    displayName: string;
    phoneNumber: string;
    location: string;
}
export enum Category {
    bike = "bike",
    furniture = "furniture",
    clothes = "clothes",
    mobile = "mobile",
    electronics = "electronics"
}
export enum ProductStatus {
    active = "active",
    pending = "pending",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approveProduct(id: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createProduct(title: string, description: string, price: bigint, category: Category, sellerPhone: string, sellerLocation: string, image: ExternalBlob): Promise<bigint>;
    deleteProduct(id: bigint): Promise<void>;
    getAllActiveProducts(): Promise<Array<ProductListing>>;
    getAllProducts(): Promise<Array<ProductListing>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getProduct(id: bigint): Promise<ProductListing | null>;
    getProductsByCategory(category: Category): Promise<Array<ProductListing>>;
    getProductsBySeller(seller: Principal): Promise<Array<ProductListing>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    rejectProduct(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProducts(keyword: string): Promise<Array<ProductListing>>;
}
