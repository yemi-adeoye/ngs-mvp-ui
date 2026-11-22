import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "../../core/services/impl/auth";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService)

  const accessToken = authService.accessToken();

  if (!accessToken) {
    return next(req)
  }

  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${accessToken}`
    },
    withCredentials: true
  })

  return next(authReq)
}
