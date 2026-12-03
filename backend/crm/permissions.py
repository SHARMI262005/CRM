from rest_framework import permissions

class CRMRolePermission(permissions.BasePermission):
    """
    Granular permission based on PDF requirements for CRM operations.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
            
        role = getattr(request.user, 'role', '')
        
        # Super Admin and Sales Manager have full access to CRM records
        if role in ['SUPER_ADMIN', 'SALES_MANAGER']:
            return True
            
        # Director has Read-Only access to CRM records
        if role == 'DIRECTOR':
            return request.method in permissions.SAFE_METHODS
            
        # Finance has Read-Only access to CRM records (Opps filtering handled in queryset)
        if role == 'FINANCE':
            return request.method in permissions.SAFE_METHODS
            
        # Sales Executive can read and write (Data isolation handled in queryset)
        if role == 'SALES_EXECUTIVE':
            # Optionally block DELETE
            if request.method == 'DELETE':
                return False
            return True
            
        # Partner Manager can read and write CRM records
        if role in ['PARTNER_MANAGER', 'REFERRAL_PARTNER']:
            return True
            
        return False

class IsAdminOrDirectorReadOnly(permissions.BasePermission):
    """
    Strict permission for Settings, Automation, and Audit Logs.
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        role = getattr(request.user, 'role', '')
        
        if role == 'SUPER_ADMIN':
            return True
            
        if role == 'DIRECTOR' and request.method in permissions.SAFE_METHODS:
            return True
            
        return False

