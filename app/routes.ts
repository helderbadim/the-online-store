import { type RouteConfig, index } from "@react-router/dev/routes";

export default [
    index("routes/_index.tsx"),
    { path: "products/:id", file: "routes/products.$id.tsx" },
    { path: "cart", file: "routes/cart.tsx" },
] satisfies RouteConfig;