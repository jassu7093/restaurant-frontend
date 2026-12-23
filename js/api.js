
const API_BASE_URL = 'http://localhost:8080';
const SESSION_KEY = 'foodhub_auth_session';

async function apiRequest(endpoint, options = {}) {
    const headers = {
        ...options.headers
    };

    // Let the browser set the multipart boundary for FormData.
    if (!(options.body instanceof FormData) && options.body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const session = authApi.getSession();

    if (session?.token) {
        headers.Authorization =
            `${session.tokenType || 'Bearer'} ${session.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    const text = await response.text();
    let data = {};

    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = { message: text };
    }

    if (!response.ok) {
        throw new Error(
            data.message ||
            data.detail ||
            data.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
}

function saveSession(data) {
  // const session = {
  //   token: data.token,
  //   tokenType: data.tokenType || 'Bearer',
  //   user: {
  //     id: data.email,
  //     name: data.fullName,
  //     email: data.email,
  //     role: data.role,
  //     enabled: true,
  //   },
  // };

  localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

export const authApi = {
  async login(email, password) {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    saveSession(data);
    return data;
  },

  async register(fullName, email, password) {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    });

    saveSession(data);
    return data;
  },

  async forgotPassword(email) {
    return await apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async verifyOtp(email, otp) {
    return await apiRequest('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },

  async resetPassword(email, otp, newPassword, confirmPassword) {
    return await apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        email,
        otp,
        newPassword,
        confirmPassword,
      }),
    });
  },

 getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
},

getToken() {
  return this.getSession()?.token || null;
},

logout() {
  localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);

},
};

export const ownerApi = {
  async createKitchenStaff(fullName, email, password) {
    return await apiRequest('/api/owner/kitchen-staff', {
      method: 'POST',
      body: JSON.stringify({
        fullName,
        email,
        password,
      }),
    });
  },
};

// PRODUCT APIs
export const productApi = {

  // Customer: get available products
  async getAvailableProducts() {
    return await apiRequest('/api/products');
  },

  // Owner: get all products
  async getAllProducts() {
    return await apiRequest('/api/products/all');
  },

  // Create product
  async createProduct(productData) {
    return await apiRequest('/api/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  // Update product
  async updateProduct(productId, productData) {
    return await apiRequest(`/api/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  // Upload or replace product image
  async uploadProductImage(productId, imageFile) {
    const formData = new FormData();

    // Must match @RequestParam("file") in Spring Boot
    formData.append('file', imageFile);

    return await apiRequest(`/api/products/${productId}/image`, {
      method: 'POST',
      body: formData,
    });
  },

  // Update product availability
  async updateAvailability(productId, available) {
    return await apiRequest(
      `/api/products/${productId}/availability?available=${available}`,
      {
        method: 'PATCH',
      }
    );
  },

  // Delete product
  async deleteProduct(productId) {
    return await apiRequest(`/api/products/${productId}`, {
      method: 'DELETE',
    });
  },
};

// CATEGORY APIs
export const categoryApi = {

  async getCategories() {
    return await apiRequest('/api/categories');
  },

  async getCategoryById(categoryId) {
    return await apiRequest(`/api/categories/${categoryId}`);
  },
};






// const API_BASE_URL = 'http://localhost:8080';
// const SESSION_KEY = 'foodhub_auth_session';

// async function apiRequest(endpoint, options = {}) {
//   const headers = {
//     'Content-Type': 'application/json',
//     ...options.headers,
//   };

//   const session = authApi.getSession();

//   if (session?.token) {
//     headers.Authorization = `${session.tokenType || 'Bearer'} ${session.token}`;
//   }

//   const response = await fetch(`${API_BASE_URL}${endpoint}`, {
//     ...options,
//     headers,
//   });

//   const text = await response.text();
//   let data = {};

//   try {
//     data = text ? JSON.parse(text) : {};
//   } catch {
//     data = { message: text };
//   }

//   if (!response.ok) {
//     throw new Error(
//       data.message ||
//       data.detail ||
//       data.error ||
//       `Request failed with status ${response.status}`
//     );
//   }

//   return data;
// }

// function saveSession(data) {
//   const session = {
//     token: data.token,
//     tokenType: data.tokenType || 'Bearer',
//     user: {
//       id: data.email,
//       name: data.fullName,
//       email: data.email,
//       role: data.role,
//       enabled: true,
//     },
//   };

//   sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
// }

// export const authApi = {
//   async login(email, password) {
//     const data = await apiRequest('/api/auth/login', {
//       method: 'POST',
//       body: JSON.stringify({ email, password }),
//     });

//     saveSession(data);
//     return data;
//   },

//   async register(fullName, email, password) {
//     const data = await apiRequest('/api/auth/register', {
//       method: 'POST',
//       body: JSON.stringify({ fullName, email, password }),
//     });

//     saveSession(data);
//     return data;
//   },

//   // Request password reset OTP
//   async forgotPassword(email) {
//     return await apiRequest('/api/auth/forgot-password', {
//       method: 'POST',
//       body: JSON.stringify({ email }),
//     });
//   },

//   // Verify password reset OTP
//   async verifyOtp(email, otp) {
//     return await apiRequest('/api/auth/verify-otp', {
//       method: 'POST',
//       body: JSON.stringify({ email, otp }),
//     });
//   },

//   // Reset password
//   async resetPassword(email, otp, newPassword, confirmPassword) {
//     return await apiRequest('/api/auth/reset-password', {
//       method: 'POST',
//       body: JSON.stringify({
//         email,
//         otp,
//         newPassword,
//         confirmPassword,
//       }),
//     });
//   },

//   getSession() {
//     try {
//       const raw = sessionStorage.getItem(SESSION_KEY);
//       return raw ? JSON.parse(raw) : null;
//     } catch {
//       return null;
//     }
//   },

//   getToken() {
//     return this.getSession()?.token || null;
//   },

//   logout() {
//     sessionStorage.removeItem(SESSION_KEY);
//   },
// };

// export const ownerApi = {
//   async createKitchenStaff(fullName, email, password) {
//     return await apiRequest('/api/owner/kitchen-staff', {
//       method: 'POST',
//       body: JSON.stringify({
//         fullName,
//         email,
//         password,
//       }),
//     });
//   },
// };
