import { request } from './http'
import type {
  AddressDto,
  AdminSummaryDto,
  AuthResult,
  BookingDto,
  CancelQuoteDto,
  CategoryDto,
  ChatReply,
  ChatRequest,
  ContentDto,
  CouponResult,
  CreateTenantRequest,
  CreateTenantAdminRequest,
  CreatedTenantAdminDto,
  CustomerVerifyRequest,
  EarningsDto,
  EmailAuthRequest,
  FeatureDefDto,
  Features,
  MastersDto,
  InvoiceDto,
  NoticeListDto,
  PaymentMethodDefDto,
  PlanTemplateDto,
  ResetTenantAdminPasswordRequest,
  SaveFeatureDefRequest,
  SavePaymentMethodDefRequest,
  SavePlanTemplateRequest,
  OtpResult,
  PaymentOrderDto,
  PaymentRowDto,
  PlaceBookingRequest,
  PlacedBookingDto,
  PlaceDto,
  PlaceSuggestionDto,
  PlanDto,
  PlatformAuthResult,
  PlatformAuditLogDto,
  UserAuditLogDto,
  ProfileDto,
  ProviderDto,
  ReferralDto,
  AccessPermissionDto,
  LookupItemDto,
  LookupLists,
  MenuItemDto,
  MenuLinkDto,
  ReportDto,
  RoleAccessDto,
  SaveAccessPermissionRequest,
  SaveLookupItemRequest,
  SaveMenuItemRequest,
  SaveStaffRequest,
  SaveStaffRoleRequest,
  StaffMemberDto,
  StaffRoleDto,
  StaffRolesDto,
  SaveAddressRequest,
  SaveCategoryRequest,
  SaveContentRequest,
  SaveServiceRequest,
  SaveVendorServiceRequest,
  ServiceDto,
  SettingsDto,
  StaffDto,
  TechnicianRegisterRequest,
  TechnicianSummaryDto,
  TenantCreatedDto,
  TenantDto,
  TenantInfoDto,
  UpdateProfileRequest,
  UpdateSettingsRequest,
  VendorRegisterRequest,
  VendorServiceDto,
} from './types'

const enc = encodeURIComponent
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body ?? {} })
const put = <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body })
const del = (path: string) => request<boolean>(path, { method: 'DELETE' })

/**
 * The only door the screens use to reach the Sahjog API. One group per area of the API; each call
 * returns the unwrapped data and throws an ApiError carrying the server's own message.
 */
export const api = {
  auth: {
    access: () => request<string[]>('/api/auth/access'),
    menu: () => request<MenuLinkDto[]>('/api/auth/menu'),
    lookups: () => request<LookupLists>('/api/auth/lookups'),
    customerSendOtp: (phone: string) =>
      request<OtpResult>('/api/auth/customer/send-otp', {
        method: 'POST',
        body: { phone },
        auth: false,
      }),
    customerVerify: (r: CustomerVerifyRequest) =>
      request<AuthResult>('/api/auth/customer/verify', { method: 'POST', body: r, auth: false }),
    customerEmail: (r: EmailAuthRequest) =>
      request<AuthResult>('/api/auth/customer/email', { method: 'POST', body: r, auth: false }),
    vendorLogin: (phone: string, password: string) =>
      request<AuthResult>('/api/auth/vendor/login', {
        method: 'POST',
        body: { phone, password },
        auth: false,
      }),
    vendorEmailLogin: (email: string, password: string) =>
      request<AuthResult>('/api/auth/vendor/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      }),
    vendorRegister: (r: VendorRegisterRequest) =>
      request<AuthResult>('/api/auth/vendor/register', { method: 'POST', body: r, auth: false }),
    technicianSendOtp: (phone: string) =>
      request<OtpResult>('/api/auth/technician/send-otp', {
        method: 'POST',
        body: { phone },
        auth: false,
      }),
    technicianVerify: (phone: string, otp: string) =>
      request<AuthResult>('/api/auth/technician/verify', {
        method: 'POST',
        body: { phone, otp },
        auth: false,
      }),
    technicianLogin: (email: string, password: string) =>
      request<AuthResult>('/api/auth/technician/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      }),
    technicianRegister: (r: TechnicianRegisterRequest) =>
      request<AuthResult>('/api/auth/technician/register', {
        method: 'POST',
        body: r,
        auth: false,
      }),
    adminLogin: (email: string, password: string) =>
      request<AuthResult>('/api/auth/admin/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      }),
    platformLogin: (email: string, password: string) =>
      request<PlatformAuthResult>('/api/platform/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      }),
    logout: (refreshToken: string) =>
      request<boolean>('/api/auth/logout', { method: 'POST', body: { refreshToken }, auth: false }),
    me: () => request<ProfileDto>('/api/auth/me'),
    updateMe: (r: UpdateProfileRequest) => put<ProfileDto>('/api/auth/me', r),
    uploadPhoto: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return request<ProfileDto>('/api/auth/me/photo', { method: 'POST', form })
    },
    uploadAadhaarPhoto: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return request<ProfileDto>('/api/auth/me/aadhaar-photo', { method: 'POST', form })
    },
    /** The Aadhaar card image, fetched with the person's own token (it is not a public file). */
    aadhaarPhoto: () => request<Blob>('/api/auth/me/aadhaar-photo', { blob: true }),
  },

  tenant: {
    current: () => request<TenantDto>('/api/tenant', { auth: false }),
    mine: () => request<TenantInfoDto>('/api/admin/tenant'),
  },

  chat: {
    ask: (r: ChatRequest) => post<ChatReply>('/api/chat', r),
  },

  catalog: {
    categories: () => request<CategoryDto[]>('/api/catalog/categories'),
    services: (params: { q?: string; categoryId?: number } = {}) =>
      request<ServiceDto[]>('/api/catalog/services', { query: params }),
    providers: (serviceId: number) =>
      request<ProviderDto[]>(`/api/catalog/services/${serviceId}/providers`),
    settings: () => request<SettingsDto>('/api/catalog/settings'),
    plans: (kind?: string) => request<PlanDto[]>('/api/catalog/plans', { query: { kind } }),
    content: () => request<ContentDto[]>('/api/catalog/content'),
  },

  customer: {
    addresses: () => request<AddressDto[]>('/api/customer/addresses'),
    addAddress: (r: SaveAddressRequest) => post<AddressDto>('/api/customer/addresses', r),
    updateAddress: (id: number, r: SaveAddressRequest) =>
      put<AddressDto>(`/api/customer/addresses/${id}`, r),
    deleteAddress: (id: number) => del(`/api/customer/addresses/${id}`),
    checkCoupon: (code: string) => post<CouponResult>('/api/customer/coupon', { code }),
    referral: () => request<ReferralDto>('/api/referral'),
    applyReferral: (code: string) => post<ReferralDto>('/api/referral/apply', { code }),
  },

  places: {
    search: (q: string) => request<PlaceSuggestionDto[]>('/api/places/search', { query: { q } }),
    details: (id: string) => request<PlaceDto>('/api/places/details', { query: { id } }),
    reverse: (lat: number, lng: number) =>
      request<PlaceDto>('/api/places/reverse', { query: { lat, lng } }),
  },

  bookings: {
    list: () => request<BookingDto[]>('/api/bookings'),
    get: (code: string) => request<BookingDto>(`/api/bookings/${enc(code)}`),
    place: (r: PlaceBookingRequest) => post<PlacedBookingDto>('/api/bookings', r),
    cancelQuote: (code: string) =>
      request<CancelQuoteDto>(`/api/bookings/${enc(code)}/cancel-quote`),
    cancel: (code: string) => post<BookingDto>(`/api/bookings/${enc(code)}/cancel`),
    reschedule: (code: string, date: string, time: string) =>
      post<BookingDto>(`/api/bookings/${enc(code)}/reschedule`, { date, time }),
    accept: (code: string) => post<BookingDto>(`/api/bookings/${enc(code)}/accept`),
    reject: (code: string) => post<BookingDto>(`/api/bookings/${enc(code)}/reject`),
    assign: (code: string, technicianId: number) =>
      post<BookingDto>(`/api/bookings/${enc(code)}/assign`, { technicianId }),
    take: (code: string) => post<BookingDto>(`/api/bookings/${enc(code)}/take`),
    start: (code: string) => post<BookingDto>(`/api/bookings/${enc(code)}/start`),
    resendCompletionOtp: (code: string) =>
      post<BookingDto>(`/api/bookings/${enc(code)}/otp/resend`),
    complete: (code: string, otp: string) =>
      post<BookingDto>(`/api/bookings/${enc(code)}/complete`, { otp }),
    recordCashPayment: (code: string, amount: number) =>
      post<BookingDto>(`/api/bookings/${enc(code)}/cash-payment`, { amount }),
    invoice: (code: string) => request<InvoiceDto>(`/api/bookings/${enc(code)}/invoice`),
  },

  payments: {
    forBooking: (r: PlaceBookingRequest) => post<PaymentOrderDto>('/api/payments/booking', r),
    forSubscription: (planId: number) =>
      post<PaymentOrderDto>('/api/payments/subscription', { planId }),
    get: (id: string) => request<PaymentOrderDto>(`/api/payments/${enc(id)}`),
    list: () => request<PaymentRowDto[]>('/api/payments'),
    refund: (id: string, amount?: number) =>
      post<PaymentRowDto>(`/api/payments/${enc(id)}/refund`, { amount }),
  },

  vendor: {
    services: () => request<VendorServiceDto[]>('/api/vendor/services'),
    updateService: (id: number, r: SaveVendorServiceRequest) =>
      put<VendorServiceDto>(`/api/vendor/services/${id}`, r),
    deleteService: (id: number) => del(`/api/vendor/services/${id}`),
    technicians: () => request<StaffDto[]>('/api/vendor/technicians'),
    addTechnician: (r: {
      name: string
      skill?: string
      phone?: string
      email: string
      password: string
    }) => post<StaffDto>('/api/vendor/technicians', r),
    removeTechnician: (id: number) => del(`/api/vendor/technicians/${id}`),
    earnings: () => request<EarningsDto>('/api/vendor/earnings'),
    requestPayout: () => post<EarningsDto>('/api/vendor/payouts'),
  },

  technician: {
    summary: () => request<TechnicianSummaryDto>('/api/technician/summary'),
  },

  subscription: {
    subscribe: (planId: number, paymentId?: string) =>
      post<ProfileDto>('/api/subscription', { planId, paymentId }),
  },

  notifications: {
    list: () => request<NoticeListDto>('/api/notifications'),
    markRead: () => post<boolean>('/api/notifications/read'),
    dismiss: (id: number) => del(`/api/notifications/${id}`),
    clear: () => del('/api/notifications'),
  },

  uploads: {
    image: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return request<string>('/api/uploads', { method: 'POST', form })
    },
  },

  admin: {
    summary: () => request<AdminSummaryDto>('/api/admin/summary'),
    report: () => request<ReportDto>('/api/admin/report'),
    users: (role?: 'Customer' | 'Vendor' | 'Technician') =>
      request<StaffDto[]>('/api/admin/users', { query: { role } }),
    setUserActive: (id: number, active: boolean) =>
      put<StaffDto>(`/api/admin/users/${id}/active`, { active }),
    setUserApproval: (id: number, approved: boolean) =>
      put<StaffDto>(`/api/admin/users/${id}/approval`, { approved }),
    extendPlan: (id: number, months: number) =>
      post<StaffDto>(`/api/admin/users/${id}/extend`, { months }),
    categories: () => request<CategoryDto[]>('/api/admin/categories'),
    addCategory: (r: SaveCategoryRequest) => post<CategoryDto>('/api/admin/categories', r),
    updateCategory: (id: number, r: SaveCategoryRequest) =>
      put<CategoryDto>(`/api/admin/categories/${id}`, r),
    services: (q?: string) => request<ServiceDto[]>('/api/admin/services', { query: { q } }),
    addService: (r: SaveServiceRequest) => post<ServiceDto>('/api/admin/services', r),
    updateService: (id: number, r: SaveServiceRequest) =>
      put<ServiceDto>(`/api/admin/services/${id}`, r),
    content: () => request<ContentDto[]>('/api/admin/content'),
    addContent: (r: SaveContentRequest) => post<ContentDto>('/api/admin/content', r),
    updateContent: (id: number, r: SaveContentRequest) =>
      put<ContentDto>(`/api/admin/content/${id}`, r),
    deleteContent: (id: number) => del(`/api/admin/content/${id}`),
    roles: () => request<StaffRolesDto>('/api/admin/roles'),
    addRole: (r: SaveStaffRoleRequest) => post<StaffRoleDto>('/api/admin/roles', r),
    updateRole: (id: number, r: SaveStaffRoleRequest) =>
      put<StaffRoleDto>(`/api/admin/roles/${id}`, r),
    deleteRole: (id: number) => del(`/api/admin/roles/${id}`),
    staff: () => request<StaffMemberDto[]>('/api/admin/staff'),
    auditLogs: (limit = 100) =>
      request<UserAuditLogDto[]>('/api/admin/audit-logs', { query: { limit } }),
    addStaff: (r: SaveStaffRequest) => post<StaffMemberDto>('/api/admin/staff', r),
    updateStaff: (id: number, r: SaveStaffRequest) =>
      put<StaffMemberDto>(`/api/admin/staff/${id}`, r),
    updateSettings: (r: UpdateSettingsRequest) => put<SettingsDto>('/api/admin/settings', r),
    updatePlans: (rows: { planId: number; price: number }[]) =>
      put<PlanDto[]>('/api/admin/plans', rows),
  },

  platform: {
    auditLogs: (limit = 100) =>
      request<PlatformAuditLogDto[]>('/api/platform/audit-logs', { query: { limit } }),
    access: () => request<string[]>('/api/platform/access'),
    menu: () => request<MenuLinkDto[]>('/api/platform/menu'),
    lookups: () => request<LookupLists>('/api/platform/lookups'),
    addMenuItem: (r: SaveMenuItemRequest) => post<MenuItemDto>('/api/platform/masters/menu', r),
    updateMenuItem: (id: number, r: SaveMenuItemRequest) =>
      put<MenuItemDto>(`/api/platform/masters/menu/${id}`, r),
    deleteMenuItem: (id: number) => del(`/api/platform/masters/menu/${id}`),
    addLookup: (r: SaveLookupItemRequest) =>
      post<LookupItemDto>('/api/platform/masters/lookups', r),
    updateLookup: (id: number, r: SaveLookupItemRequest) =>
      put<LookupItemDto>(`/api/platform/masters/lookups/${id}`, r),
    deleteLookup: (id: number) => del(`/api/platform/masters/lookups/${id}`),
    addAccess: (r: SaveAccessPermissionRequest) =>
      post<AccessPermissionDto>('/api/platform/masters/access', r),
    updateAccess: (accessId: string, r: SaveAccessPermissionRequest) =>
      put<AccessPermissionDto>(`/api/platform/masters/access/${encodeURIComponent(accessId)}`, r),
    adminRole: () => request<RoleAccessDto>('/api/platform/roles/admin'),
    saveAdminRole: (accessIds: string[]) =>
      put<RoleAccessDto>('/api/platform/roles/admin', { accessIds }),
    superAdminRole: () => request<RoleAccessDto>('/api/platform/roles/super-admin'),
    saveSuperAdminRole: (accessIds: string[]) =>
      put<RoleAccessDto>('/api/platform/roles/super-admin', { accessIds }),
    tenants: () => request<TenantInfoDto[]>('/api/platform/tenants'),
    tenantAdmins: (id: number) =>
      request<CreatedTenantAdminDto[]>(`/api/platform/tenants/${id}/admins`),
    tenantCategories: (id: number) =>
      request<CategoryDto[]>(`/api/platform/tenants/${id}/categories`),
    addTenantService: (id: number, r: SaveServiceRequest) =>
      post<ServiceDto>(`/api/platform/tenants/${id}/services`, r),
    createTenant: (r: CreateTenantRequest) => post<TenantCreatedDto>('/api/platform/tenants', r),
    createTenantAdmin: (id: number, r: CreateTenantAdminRequest) =>
      post<CreatedTenantAdminDto>(`/api/platform/tenants/${id}/admins`, r),
    resetTenantAdminCredentials: (
      id: number,
      adminId: number,
      r: ResetTenantAdminPasswordRequest,
    ) => put<CreatedTenantAdminDto>(`/api/platform/tenants/${id}/admins/${adminId}/credentials`, r),
    setTenantActive: (id: number, active: boolean) =>
      put<TenantInfoDto>(`/api/platform/tenants/${id}/active`, { active }),
    setFeatures: (id: number, features: Partial<Features>) =>
      put<Features>(`/api/platform/tenants/${id}/features`, features),
    masters: () => request<MastersDto>('/api/platform/masters'),
    addFeature: (r: SaveFeatureDefRequest) =>
      post<FeatureDefDto>('/api/platform/masters/features', r),
    updateFeature: (code: string, r: SaveFeatureDefRequest) =>
      put<FeatureDefDto>(`/api/platform/masters/features/${encodeURIComponent(code)}`, r),
    addPaymentMethod: (r: SavePaymentMethodDefRequest) =>
      post<PaymentMethodDefDto>('/api/platform/masters/payment-methods', r),
    updatePaymentMethod: (code: string, r: SavePaymentMethodDefRequest) =>
      put<PaymentMethodDefDto>(
        `/api/platform/masters/payment-methods/${encodeURIComponent(code)}`,
        r,
      ),
    addPlanTemplate: (r: SavePlanTemplateRequest) =>
      post<PlanTemplateDto>('/api/platform/masters/plans', r),
    updatePlanTemplate: (id: number, r: SavePlanTemplateRequest) =>
      put<PlanTemplateDto>(`/api/platform/masters/plans/${id}`, r),
    deletePlanTemplate: (id: number) => del(`/api/platform/masters/plans/${id}`),
  },
}
