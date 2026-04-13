const isLogin = (req, res, next) => {
    try {
        if (req.session.user) {
            return next();              // ✅ stop here
        } else {
            return res.redirect("/");   // ✅ stop here
        }
    } catch (error) {
        console.log(error.message);
    }
};


const isLogout = (req, res, next) => {
    try {
        if (req.session.user) {
            return res.redirect("/dashboard");
        } else {
            return next();
        }
    } catch (error) {
        console.log(error.message);
    }
};

module.exports = {  
    isLogin,
    isLogout
};