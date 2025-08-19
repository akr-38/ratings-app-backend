export function check_admin(req, res, next){
    if(req.user.role !== "admin"){
        return req.status(403).json({"Message": "Forbidden: Admins only"})
    }
    next();
}