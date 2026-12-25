/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Em dev as imagens podem vir da API local (STORAGE_DRIVER=local), que o
    // otimizador do Next bloqueia por ser um host não listado/IP privado.
    unoptimized: process.env.NODE_ENV === 'development',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'sopnaeuyucbhwyimmrpn.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
}

export default nextConfig
