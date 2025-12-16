-- Add additional user fields for complete profile information
ALTER TABLE usuarios 
ADD COLUMN rut VARCHAR(20),
ADD COLUMN region VARCHAR(100),
ADD COLUMN comuna VARCHAR(100),
ADD COLUMN pais VARCHAR(100) DEFAULT 'Chile';

-- Add index for RUT lookups (optional but recommended)
CREATE INDEX idx_usuarios_rut ON usuarios(rut);
