import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

// Example page components
// Make sure the file exists at the correct path and with the correct extension, e.g., product-discount.tsx
const Product = React.lazy(() => import('./components/product-discount'));


const AppRoutes: React.FC = () => (
    <Router>
        <React.Suspense fallback={<div>Loading...</div>}>
            <Routes>
                <Route path="/" element={<Product />} />
                <Route path="/product" element={<Product />} />
            </Routes>
        </React.Suspense>
    </Router>
);



export default AppRoutes;