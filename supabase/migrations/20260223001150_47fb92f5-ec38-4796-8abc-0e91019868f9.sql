ALTER TABLE public.voucher_redemptions
ADD CONSTRAINT voucher_redemptions_voucher_id_fkey
FOREIGN KEY (voucher_id) REFERENCES public.vouchers(id);