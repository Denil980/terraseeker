-- Seed Profiles (Mock users from Stitch community feed)
INSERT INTO public.profiles (id, username, full_name, avatar_url, explored_score, countries_visited)
VALUES
  ('a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d', 'nomad_sam', 'Sam Taylor', 'https://lh3.googleusercontent.com/aida-public/AB6AXuABqar_oJ3ty0bD99ouzmQ1SWXHHKfFIHpmoocFON5lBnmFDnhQZaRuXpfqNtEYf2dRqtTtDqcTmc1p3-Y-H0VOkODI_bWL3knlvnEUvtawlbWLs4i-rGIau6OgQ_DkD8ZLNj87fqD-C4AFlQn3KKodu5ijncOTm1z6O73gUCHIRnZtsR8zjWessnlK0LyAMQOPpNJg0rIb21w8TcP7rFi3VXfJE3AO53StCyjrFNOuSmrXePTP83vSHTzsVGOjbOvXe5n7TZnvO7TD', 240, ARRAY['Indonesia', 'Japan']),
  ('b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e', 'elara_explores', 'Elara Vance', 'https://lh3.googleusercontent.com/aida-public/AB6AXuB27hxn8u10Bkyq67PpjpMc4oipicUlc6lXEH7ZEp7bK0JDiT_7BCSDLHgvyXmTgLWXw46MCXuhf6dLHQFcXe11BDpXAwz7-RBoIpDgV0bc0ISSDw3jr3uz3xHYnISvXndH5-285ERTM7__PmMhEQYGX219dF01RIQLfZz7lzYTi7__ghobEr8-ggkUdsolAj_d531sUOnY3kfvAAcos8oMW3x3hMjmTAAwOUVEgXplmF6CCR-QpH2y_U4eVf3SERygOc2X1BszKs6u', 560, ARRAY['Iceland', 'Italy']),
  ('c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f', 'tech_trailblazer', 'Julian Vance', 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9ZXmyKR_QlxpTAEaBlV2qtqpQKYDJqawuVhB8YFG3S4CKoFw8aioDtZpN5jzzJSZKCu0HWSgUZTSZQc5RZmB3u4sLzJmbQ9fZSXmGg-s3SSewE5vkfbwAvVP3HHFccI7Ht4Wp6GVNA7w3j0keDjIGI2S5ufWfRZF9s87XhXlgN4CKeJaKuN7XWNnGeobxtp1GG0XMO4bM_8Q1yo5MQdJtJ_eqKWkjmcJIw34tTENJcsSD6QpLqOGPb4mD1DNkQ1QPwfehxQCxxahu', 940, ARRAY['Japan', 'Chile', 'France'])
ON CONFLICT (id) DO NOTHING;

-- Seed Places (Coordinates derived from real destinations)
INSERT INTO public.places (name, description, category, country, city, location, rating, image_url, embedding)
VALUES
  (
    'Kinkaku-ji (Golden Pavilion)',
    'Zen Buddhist temple in Kyoto, Japan where the top two floors are completely covered in gold leaf. Stunning reflecting pond landscapes.',
    'culture', 'Japan', 'Kyoto',
    ST_SetSRID(ST_Point(135.7292, 35.0394), 4326)::geography,
    4.9,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA98oXby4QgJgoUtFdGU1XAC1-uA-i7ovvnSFsvBSJXZSN7lMIkdxl5QNr1uAWKHoK9VXJ7GHa6QIaYVwECEJv-flecnl57MxtgKANMXNA-J4No-ncFf89jGimPkk4gpxNqpnONImOaCUNatMZWSx3SgdggpMg_FwKsMRqkrJP2-IrzoUybNYxP9Qy5QdCUhtIlNFONmgmbhG8lWgPydNdmqrllHNLIMrafJKM2R9m0PMWj8Ig9DOigoPBbI5CztwHnTlC4yeflLcq7',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Base Las Torres Trail',
    'Challenging day hike in Torres del Paine, Chile offering panoramic views of three jagged granite towers reflecting in a green glacier lake.',
    'adventure', 'Chile', 'Torres del Paine',
    ST_SetSRID(ST_Point(-72.9869, -50.9423), 4326)::geography,
    4.8,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBG77zLR1RycAsnO3SrEqL9VNAUmEIBpIzFMqK8zFvlu_HNwdySQ7WyqT0tJUUKq1pM0Jg9tMLTNDN5LMF26W-Zp3BbsTrONa4qaYIDbwy5T1RNni-DjTwyizbuyOHNeNhYPlSpHHkm_3WPqsk3Z0RRwmWMzlEihbg7TXeHo47znOk4Vs79_BA8mW1iHU1pFNdhJi1Os61NeMGprLvmt9oBy4ua8f957g6pJXx-ufLV7FBmma3zIXD0ZuEt_lNm3dYLiVUfHIi_Uoc7',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Bora Bora Lagoon',
    'Turquoise tropical lagoon surrounded by volcanic islets, coral reefs, and overwater bungalows in French Polynesia.',
    'luxury', 'French Polynesia', 'Bora Bora',
    ST_SetSRID(ST_Point(-151.7415, -16.5004), 4326)::geography,
    5.0,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAb4_FDjfU1RIxUDrAt8oBrumHxQLENnyYPwFFV6JuF_ngwvW9ZwdWT8GAiHllOCze-gc_DTPfmcM6gWJWiSoZD38JQA0gzlcfMusPyzFdvgMzAAeufOX-Q1F7TWGb_xmCYX_2qFRWRg5W0mKw7LZJAujYgJSd7p6J5pk79tgMT0gMuHydk0DVVPj0aLk2IaKlvJ-ff4b34JAb26VxVWZkhO-dS7C0IfCJ9PPzmxMvHQmA5IXvW7FfBlLWb0TxvE59qNs-0GfLpsoUX',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Black Sand Beach (Reynisfjara)',
    'Dramatic black sand coastline near Vik, Iceland with giant basalt column formations and powerful, crashing Atlantic surf.',
    'nature', 'Iceland', 'Vik',
    ST_SetSRID(ST_Point(-19.0060, 63.4194), 4326)::geography,
    4.7,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuANt486vh52Av-l7DVP9iYNWS4MKMQWGE2o_mJ9H06NzYgSIQfrtsxpLIhvP8W6VNaQaegVqKtzCPG7cOo2kRDobhGFSfgC8WGomdFhVE9MAEEGd3dkRsZjXyI_rJjnjE-DLSPtMAVz6WsO3Qj4D5u2cEn3SOUY6mw2vkPcN1PK8XkklM3YtGHyc9KSc7u2hVWyAau_gUMQ4K-FoR_zHgh_-ui52JxDJwfpLNaWrU6QLT_04ERSozyKeJyWznvFww6hXzIkTt3XDlR9',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Matterhorn Peak / Zermatt Chalets',
    'Iconic snow-capped alpine pyramid peak in Zermatt, Switzerland. Premium luxury mountain chalets and alpine ski paths.',
    'luxury', 'Switzerland', 'Zermatt',
    ST_SetSRID(ST_Point(7.7491, 46.0207), 4326)::geography,
    4.9,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCsTS5VWkMyabvAPh7m-MESx_-eDuMCY5goEcS6PtEHzJ6u1QCrx4nu7nfd1ZnomhYI4x3WgKqsVIz9IyL9uuswiZ1jKdlPimw0YPqEPzMKbtAD0cpoout9BkOubolaZU_s7ZCu0ZeIeLrXOx8Rqpvwg6EGi0_VpUxlDKWI9VZghKtpMgZ54FU96wAgdyZ7pl2Jf-Dn2Gy7sRhzqbDxZh3nXTjRczZL8VEC-zev3Xs1ooPGsZNwR76vnyPfex2vnHG-O2j1WeIvmGq5',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Serengeti Savanna Route',
    'Golden grassland savanna in Tanzania populated by herds of migrating elephants, lions, and zebras during sunrise.',
    'adventure', 'Tanzania', 'Serengeti',
    ST_SetSRID(ST_Point(34.8333, -2.1540), 4326)::geography,
    4.8,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDZxaQlpYastaKWSZLBOkX2773ndHpHYKMMxe1vVcrN6rzV80qmqPZGOQJEIKoSvayWrGcfJF5IHp1sInwIw4kERV0R9l9XHFgqy3q8JBBGT_-ua1rsvfC3wVseOA_lepw66MD9LxH2v-rQ2KDvH65VO9VH1Vb9_9vH5mDKGkZaIeoBjvScu1eZaI-s3foFFhrwsnnmjtQFhF6bduiUWwzgYO_hPZxmkMIGMghaHxZuSbRHT5mtEDWcGwjvRHqgFfzJ0tkB65mEPg2h',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Gásadalur Cliffs & Waterfall',
    'A secluded village in the Faroe Islands featuring the iconic Múlafossur waterfall emptying directly into the North Atlantic ocean.',
    'nature', 'Faroe Islands', 'Gásadalur',
    ST_SetSRID(ST_Point(-7.4333, 62.1167), 4326)::geography,
    4.8,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDVDvyWNIkJqSRpm9W1nBLDl-fTVGh9EfNqPcN0Zd5K2ww5dmgPw_19c37aUQhUdRm9ShJs0_hkVjLFs4IiV1MAHCII1MznwRxod6paaDOdD3iFA0X3N2LyX-aAsSBkx0NiQUXOEIMuXZmZUCPD1f9fkgeeE2CyNDyVvT_Qq6q51hkWVwZetGm_SNaWdSiZpM6-wZbZOPbcrfMqQL4zULPwvmr72b236gm0vFj8u6VgJjo1oTrEMFOOgIEJBhZDibaOJV-T5Xx8Gtw6',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Lake Sorapis',
    'A majestic, high-altitude emerald-turquoise lake nestled deep in the Italian Dolomites, framed by steep vertical limestone peaks.',
    'adventure', 'Italy', 'Cortina d''Ampezzo',
    ST_SetSRID(ST_Point(12.2100, 46.5200), 4326)::geography,
    4.9,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDgm8moUv0sQB56kjJjpsgUHdGvg29gu9gBuM5_KwC6Mkh6CAbYFhIdlEpiBtdPJtMTj4MzLaPyep2J-XjH7oQcUW6zqEcSxIKiy2tOmw-AIqabvKAFGwJ9VFp-utz6vmlT8fXZUQfmK4Eeku96eOYaR8xhSFayVEI1zHw1Fn4PKr2MFcWiAE_RAH4RmbTtwMIBb9cun4MtuvrgxpJuc27-fmJt4tbwCcWyId8DmRljksRKIaYUzEP_8j-VvtfYrxYyZrCBxvwXLyp9',
    array_fill(0, ARRAY[1536])::vector
  ),
  (
    'Yakushima Ancient Forest',
    'Lush, moss-covered primary cedar forests and damp canopy networks that served as the artistic backdrop for Princess Mononoke.',
    'nature', 'Japan', 'Yakushima',
    ST_SetSRID(ST_Point(130.5083, 30.3444), 4326)::geography,
    4.7,
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC2CMROBybfGQg1rSzUBHnzUxwl2nEfC_ktAP6PI5vofA5GHQPpJ3AlHZwiUtoGI9OT9gp42XuTyXwCkw4n6GzgBcDpkMJ3Yw7R3QgY0Xoq_h22GdI7FtpW3JzA5pyUzhF7werhH5BCiilDq3e23vPFL5D_e6kL83UDAKkxvu7HV7HHM-4RBsX8ZAu1Pgy5xbM63t5MT1FZnpig-WgZnUVIlwWbPeaNGalW1W-QD-_0noVBkugMvqCl3adw8ohyK2IhCP7RZNBMWm9p',
    array_fill(0, ARRAY[1536])::vector
  );
