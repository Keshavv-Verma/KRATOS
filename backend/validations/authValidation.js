export const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  console.log('Validation input:', { name, email, password });

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ 
      success: false, 
      message: 'Name must be at least 2 characters' 
    });
  }

  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide a valid email' 
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ 
      success: false, 
      message: 'Password must be at least 6 characters' 
    });
  }

  console.log('Validation passed');
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Please provide a valid email' 
    });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({ 
      success: false, 
      message: 'Password is required' 
    });
  }

  next();
};
