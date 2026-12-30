
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "admin_activity_logs": {
                  Row: {
                    "action": string,"admin_email": string,"admin_id": string | null,"created_at": string,"entity": string,"entity_id": string,"id": number,"summary": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"admin_email"?: string,"admin_id"?: string | null,"created_at"?: string,"entity": string,"entity_id"?: string,"id"?: never,"summary"?: string
                  }
                  Update: {
                    "action"?: string,"admin_email"?: string,"admin_id"?: string | null,"created_at"?: string,"entity"?: string,"entity_id"?: string,"id"?: never,"summary"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "admin_activity_logs_admin_id_fkey"
      columns: ["admin_id"]
isOneToOne: false
      referencedRelation: "admin_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"admin_permissions": {
                  Row: {
                    "admin_id": string,"permission_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_id": string,"permission_id": string
                  }
                  Update: {
                    "admin_id"?: string,"permission_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "admin_permissions_admin_id_fkey"
      columns: ["admin_id"]
isOneToOne: false
      referencedRelation: "admin_profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "admin_permissions_permission_id_fkey"
      columns: ["permission_id"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["id"]
    }
                  ]
                },"admin_profiles": {
                  Row: {
                    "created_at": string,"email": string,"full_name": string,"id": string,"is_active": boolean,"last_login_at": string | null,"role_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"email": string,"full_name"?: string,"id": string,"is_active"?: boolean,"last_login_at"?: string | null,"role_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"email"?: string,"full_name"?: string,"id"?: string,"is_active"?: boolean,"last_login_at"?: string | null,"role_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "admin_profiles_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    }
                  ]
                },"car_brands": {
                  Row: {
                    "created_at": string,"id": string,"is_luxury": boolean,"name": string,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_luxury"?: boolean,"name": string,"slug": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_luxury"?: boolean,"name"?: string,"slug"?: string
                  }
                  Relationships: [
                    
                  ]
                },"car_models": {
                  Row: {
                    "brand_id": string,"created_at": string,"id": string,"name": string,"slug": string,"year_from": number | null,"year_to": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "brand_id": string,"created_at"?: string,"id"?: string,"name": string,"slug": string,"year_from"?: number | null,"year_to"?: number | null
                  }
                  Update: {
                    "brand_id"?: string,"created_at"?: string,"id"?: string,"name"?: string,"slug"?: string,"year_from"?: number | null,"year_to"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "car_models_brand_id_fkey"
      columns: ["brand_id"]
isOneToOne: false
      referencedRelation: "car_brands"
      referencedColumns: ["id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "created_at": string,"cta_label": string,"description": string,"id": string,"is_published": boolean,"media_id": string | null,"name": string,"parent_id": string | null,"seo_description": string,"seo_title": string,"slug": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"cta_label"?: string,"description"?: string,"id"?: string,"is_published"?: boolean,"media_id"?: string | null,"name": string,"parent_id"?: string | null,"seo_description"?: string,"seo_title"?: string,"slug": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"cta_label"?: string,"description"?: string,"id"?: string,"is_published"?: boolean,"media_id"?: string | null,"name"?: string,"parent_id"?: string | null,"seo_description"?: string,"seo_title"?: string,"slug"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "categories_media_id_fkey"
      columns: ["media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "categories_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    }
                  ]
                },"contact_clicks": {
                  Row: {
                    "channel": Database["public"]['Enums']["contact_channel"],"clicked_at": string,"id": number,"page_path": string,"product_id": string | null,"visitor_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "channel": Database["public"]['Enums']["contact_channel"],"clicked_at"?: string,"id"?: never,"page_path"?: string,"product_id"?: string | null,"visitor_hash": string
                  }
                  Update: {
                    "channel"?: Database["public"]['Enums']["contact_channel"],"clicked_at"?: string,"id"?: never,"page_path"?: string,"product_id"?: string | null,"visitor_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "contact_clicks_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"builds": {
                  Row: { "id": string,"slug": string,"title": string,"car": string,"details": string,"owner_name": string,"testimonial": string,"before_media_id": string | null,"after_media_id": string | null,"brand": string,"model": string,"variant": string,"year": number | null,"cost": string,"installation": string,"install_video_id": string | null,"video_id": string | null,"product_ids": string[],"has_consent": boolean,"is_published": boolean,"created_at": string,"updated_at": string }
                  ComputedFields: never
                  Insert: { "id"?: string,"slug": string,"title": string,"car": string,"details"?: string,"owner_name"?: string,"testimonial"?: string,"before_media_id"?: string | null,"after_media_id"?: string | null,"brand"?: string,"model"?: string,"variant"?: string,"year"?: number | null,"cost"?: string,"installation"?: string,"install_video_id"?: string | null,"video_id"?: string | null,"product_ids"?: string[],"has_consent"?: boolean,"is_published"?: boolean,"created_at"?: string,"updated_at"?: string }
                  Update: { "id"?: string,"slug"?: string,"title"?: string,"car"?: string,"details"?: string,"owner_name"?: string,"testimonial"?: string,"before_media_id"?: string | null,"after_media_id"?: string | null,"brand"?: string,"model"?: string,"variant"?: string,"year"?: number | null,"cost"?: string,"installation"?: string,"install_video_id"?: string | null,"video_id"?: string | null,"product_ids"?: string[],"has_consent"?: boolean,"is_published"?: boolean,"created_at"?: string,"updated_at"?: string }
                  Relationships: [{"foreignKeyName":"builds_before_media_id_fkey","columns":["before_media_id"],"isOneToOne":false,"referencedRelation":"media","referencedColumns":["id"]},{"foreignKeyName":"builds_after_media_id_fkey","columns":["after_media_id"],"isOneToOne":false,"referencedRelation":"media","referencedColumns":["id"]},{"foreignKeyName":"builds_video_id_fkey","columns":["video_id"],"isOneToOne":false,"referencedRelation":"media","referencedColumns":["id"]},{"foreignKeyName":"builds_install_video_id_fkey","columns":["install_video_id"],"isOneToOne":false,"referencedRelation":"media","referencedColumns":["id"]}]
                },"collections": {
                  Row: { "id": string,"slug": string,"look": string,"name": string,"tagline": string,"story": string,"note": string,"media_id": string | null,"product_ids": string[],"is_published": boolean,"sort_order": number,"created_at": string,"updated_at": string }
                  ComputedFields: never
                  Insert: { "id"?: string,"slug": string,"look"?: string,"name": string,"tagline"?: string,"story"?: string,"note"?: string,"media_id"?: string | null,"product_ids"?: string[],"is_published"?: boolean,"sort_order"?: number,"created_at"?: string,"updated_at"?: string }
                  Update: { "id"?: string,"slug"?: string,"look"?: string,"name"?: string,"tagline"?: string,"story"?: string,"note"?: string,"media_id"?: string | null,"product_ids"?: string[],"is_published"?: boolean,"sort_order"?: number,"created_at"?: string,"updated_at"?: string }
                  Relationships: [{"foreignKeyName":"collections_media_id_fkey","columns":["media_id"],"isOneToOne":false,"referencedRelation":"media","referencedColumns":["id"]}]
                },"enquiries": {
                  Row: { "id": string,"name": string,"phone": string,"email": string,"city": string,"car": string,"colour": string,"items": Json,"parts_total": number,"fitting_total": number,"to_quote": number,"budget": string,"message": string,"contact_by": string,"link": string,"consented_at": string,"is_done": boolean,"created_at": string }
                  ComputedFields: never
                  Insert: { "id"?: string,"name": string,"phone": string,"email"?: string,"city"?: string,"car"?: string,"colour"?: string,"items"?: Json,"parts_total"?: number,"fitting_total"?: number,"to_quote"?: number,"budget"?: string,"message"?: string,"contact_by"?: string,"link"?: string,"consented_at"?: string,"is_done"?: boolean,"created_at"?: string }
                  Update: { "id"?: string,"name"?: string,"phone"?: string,"email"?: string,"city"?: string,"car"?: string,"colour"?: string,"items"?: Json,"parts_total"?: number,"fitting_total"?: number,"to_quote"?: number,"budget"?: string,"message"?: string,"contact_by"?: string,"link"?: string,"consented_at"?: string,"is_done"?: boolean,"created_at"?: string }
                  Relationships: []
                },"faqs": {
                  Row: {
                    "answer": string,"id": string,"is_published": boolean,"question": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "answer": string,"id"?: string,"is_published"?: boolean,"question": string,"sort_order"?: number
                  }
                  Update: {
                    "answer"?: string,"id"?: string,"is_published"?: boolean,"question"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"gallery_categories": {
                  Row: {
                    "created_at": string,"id": string,"name": string,"slug": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"name": string,"slug": string,"sort_order"?: number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"name"?: string,"slug"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"gallery_items": {
                  Row: {
                    "before_media_id": string | null,"category_id": string | null,"created_at": string,"description": string,"id": string,"is_published": boolean,"media_id": string,"sort_order": number,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "before_media_id"?: string | null,"category_id"?: string | null,"created_at"?: string,"description"?: string,"id"?: string,"is_published"?: boolean,"media_id": string,"sort_order"?: number,"title"?: string
                  }
                  Update: {
                    "before_media_id"?: string | null,"category_id"?: string | null,"created_at"?: string,"description"?: string,"id"?: string,"is_published"?: boolean,"media_id"?: string,"sort_order"?: number,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "gallery_items_before_media_id_fkey"
      columns: ["before_media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gallery_items_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "gallery_categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "gallery_items_media_id_fkey"
      columns: ["media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"media": {
                  Row: {
                    "alt": string,"created_at": string,"created_by": string | null,"external_id": string | null,"external_url": string | null,"height": number | null,"id": string,"kind": Database["public"]['Enums']["media_kind"],"mime": string | null,"path": string | null,"poster_path": string | null,"provider": string | null,"size_bytes": number | null,"title": string,"width": number | null,"widths": (number)[]
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string,"created_at"?: string,"created_by"?: string | null,"external_id"?: string | null,"external_url"?: string | null,"height"?: number | null,"id"?: string,"kind": Database["public"]['Enums']["media_kind"],"mime"?: string | null,"path"?: string | null,"poster_path"?: string | null,"provider"?: string | null,"size_bytes"?: number | null,"title"?: string,"width"?: number | null,"widths"?: (number)[]
                  }
                  Update: {
                    "alt"?: string,"created_at"?: string,"created_by"?: string | null,"external_id"?: string | null,"external_url"?: string | null,"height"?: number | null,"id"?: string,"kind"?: Database["public"]['Enums']["media_kind"],"mime"?: string | null,"path"?: string | null,"poster_path"?: string | null,"provider"?: string | null,"size_bytes"?: number | null,"title"?: string,"width"?: number | null,"widths"?: (number)[]
                  }
                  Relationships: [
                    {
      foreignKeyName: "media_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"page_sections": {
                  Row: {
                    "body": string,"cta_href": string,"cta_label": string,"cta2_href": string,"cta2_label": string,"heading": string,"is_visible": boolean,"items": NonNullable<Json>,"key": string,"label": string,"media_id": string | null,"page": string,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"cta_href"?: string,"cta_label"?: string,"cta2_href"?: string,"cta2_label"?: string,"heading"?: string,"is_visible"?: boolean,"items"?: NonNullable<Json>,"key": string,"label": string,"media_id"?: string | null,"page": string,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "body"?: string,"cta_href"?: string,"cta_label"?: string,"cta2_href"?: string,"cta2_label"?: string,"heading"?: string,"is_visible"?: boolean,"items"?: NonNullable<Json>,"key"?: string,"label"?: string,"media_id"?: string | null,"page"?: string,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "page_sections_media_id_fkey"
      columns: ["media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"permissions": {
                  Row: {
                    "description": string,"id": string,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id": string,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "description"?: string,"id"?: string,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"policy_pages": {
                  Row: {
                    "body": string,"is_published": boolean,"published_at": string | null,"slug": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"is_published"?: boolean,"published_at"?: string | null,"slug": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "body"?: string,"is_published"?: boolean,"published_at"?: string | null,"slug"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"product_compatibility": {
                  Row: {
                    "brand_id": string,"id": string,"model_id": string | null,"notes": string,"product_id": string,"year_from": number | null,"year_to": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "brand_id": string,"id"?: string,"model_id"?: string | null,"notes"?: string,"product_id": string,"year_from"?: number | null,"year_to"?: number | null
                  }
                  Update: {
                    "brand_id"?: string,"id"?: string,"model_id"?: string | null,"notes"?: string,"product_id"?: string,"year_from"?: number | null,"year_to"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_compatibility_brand_id_fkey"
      columns: ["brand_id"]
isOneToOne: false
      referencedRelation: "car_brands"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_compatibility_model_id_brand_id_fkey"
      columns: ["model_id","brand_id"]
isOneToOne: false
      referencedRelation: "car_models"
      referencedColumns: ["id","brand_id"]
    },{
      foreignKeyName: "product_compatibility_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_media": {
                  Row: {
                    "is_cover": boolean,"media_id": string,"product_id": string,"role": Database["public"]['Enums']["media_role"],"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "is_cover"?: boolean,"media_id": string,"product_id": string,"role"?: Database["public"]['Enums']["media_role"],"sort_order"?: number
                  }
                  Update: {
                    "is_cover"?: boolean,"media_id"?: string,"product_id"?: string,"role"?: Database["public"]['Enums']["media_role"],"sort_order"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_media_media_id_fkey"
      columns: ["media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "product_media_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_specifications": {
                  Row: {
                    "id": string,"label": string,"product_id": string,"sort_order": number,"value": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"label": string,"product_id": string,"sort_order"?: number,"value": string
                  }
                  Update: {
                    "id"?: string,"label"?: string,"product_id"?: string,"sort_order"?: number,"value"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_specifications_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_stats": {
                  Row: {
                    "clicks": number,"product_id": string,"views": number
                  }
                  ComputedFields: never
                  Insert: {
                    "clicks"?: number,"product_id": string,"views"?: number
                  }
                  Update: {
                    "clicks"?: number,"product_id"?: string,"views"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_stats_product_id_fkey"
      columns: ["product_id"]
isOneToOne: true
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"product_views": {
                  Row: {
                    "id": number,"product_id": string,"viewed_at": string,"visitor_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: never,"product_id": string,"viewed_at"?: string,"visitor_hash": string
                  }
                  Update: {
                    "id"?: never,"product_id"?: string,"viewed_at"?: string,"visitor_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "product_views_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    }
                  ]
                },"products": {
                  Row: {
                    "category_id": string | null,"cod_available": boolean,"colour": string,"created_at": string,"created_by": string | null,"description": string,"dimensions": string,"display_price": number | null,"display_sale_price": number | null,"featured_order": number,"finish": string,"id": string,"installation_info": string,"is_featured": boolean,"is_new_arrival": boolean,"is_universal": boolean,"material": string,"name": string,"package_contents": string,"price": number | null,"price_is_from": boolean,"installation_cost": string,"fitting_price": number | null,"published_at": string | null,"rating_avg": number,"rating_count": number,"road_use_note": string,"road_use_status": string,"road_use_evidence": string,"intended_use": string,"noise_emission_info": string,"certifications": string,"authenticity_info": string,"country_of_origin": string,"search_doc": string,"sale_price": number | null,"seo_description": string,"seo_title": string,"shipping_info": string,"short_description": string,"show_price": boolean,"sku": string,"slug": string,"status": Database["public"]['Enums']["product_status"],"stock_status": Database["public"]['Enums']["stock_status"],"updated_at": string,"warranty_info": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"cod_available"?: boolean,"colour"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"dimensions"?: string,"display_price"?: never,"display_sale_price"?: never,"featured_order"?: number,"finish"?: string,"id"?: string,"installation_info"?: string,"is_featured"?: boolean,"is_new_arrival"?: boolean,"is_universal"?: boolean,"material"?: string,"name": string,"package_contents"?: string,"price"?: number | null,"price_is_from"?: boolean,"installation_cost"?: string,"fitting_price"?: number | null,"published_at"?: string | null,"rating_avg"?: number,"rating_count"?: number,"road_use_note"?: string,"road_use_status"?: string,"road_use_evidence"?: string,"intended_use"?: string,"noise_emission_info"?: string,"certifications"?: string,"authenticity_info"?: string,"country_of_origin"?: string,"search_doc"?: string,"sale_price"?: number | null,"seo_description"?: string,"seo_title"?: string,"shipping_info"?: string,"short_description"?: string,"show_price"?: boolean,"sku": string,"slug": string,"status"?: Database["public"]['Enums']["product_status"],"stock_status"?: Database["public"]['Enums']["stock_status"],"updated_at"?: string,"warranty_info"?: string
                  }
                  Update: {
                    "category_id"?: string | null,"cod_available"?: boolean,"colour"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string,"dimensions"?: string,"display_price"?: never,"display_sale_price"?: never,"featured_order"?: number,"finish"?: string,"id"?: string,"installation_info"?: string,"is_featured"?: boolean,"is_new_arrival"?: boolean,"is_universal"?: boolean,"material"?: string,"name"?: string,"package_contents"?: string,"price"?: number | null,"price_is_from"?: boolean,"installation_cost"?: string,"fitting_price"?: number | null,"published_at"?: string | null,"rating_avg"?: number,"rating_count"?: number,"road_use_note"?: string,"road_use_status"?: string,"road_use_evidence"?: string,"intended_use"?: string,"noise_emission_info"?: string,"certifications"?: string,"authenticity_info"?: string,"country_of_origin"?: string,"search_doc"?: string,"sale_price"?: number | null,"seo_description"?: string,"seo_title"?: string,"shipping_info"?: string,"short_description"?: string,"show_price"?: boolean,"sku"?: string,"slug"?: string,"status"?: Database["public"]['Enums']["product_status"],"stock_status"?: Database["public"]['Enums']["stock_status"],"updated_at"?: string,"warranty_info"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "products_created_by_fkey"
      columns: ["created_by"]
isOneToOne: false
      referencedRelation: "admin_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"preview_customers": {
                  Row: {
                    "allowed": number,"code": string,"created_at": string,"email": string,"id": string,"is_active": boolean,"last_seen_at": string | null,"name": string,"note": string,"phone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "allowed"?: number,"code": string,"created_at"?: string,"email": string,"id"?: string,"is_active"?: boolean,"last_seen_at"?: string | null,"name"?: string,"note"?: string,"phone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "allowed"?: number,"code"?: string,"created_at"?: string,"email"?: string,"id"?: string,"is_active"?: boolean,"last_seen_at"?: string | null,"name"?: string,"note"?: string,"phone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"preview_unlocks": {
                  Row: {
                    "brand": string,"car": string,"colour": string,"created_at": string,"customer_id": string,"fuel": string,"id": string,"model": string,"product_id": string | null,"product_name": string,"year": number
                  }
                  ComputedFields: never
                  Insert: {
                    "brand": string,"car": string,"colour": string,"created_at"?: string,"customer_id": string,"fuel"?: string,"id"?: string,"model": string,"product_id"?: string | null,"product_name": string,"year"?: number
                  }
                  Update: {
                    "brand"?: string,"car"?: string,"colour"?: string,"created_at"?: string,"customer_id"?: string,"fuel"?: string,"id"?: string,"model"?: string,"product_id"?: string | null,"product_name"?: string,"year"?: number
                  }
                  Relationships: [
                    { foreignKeyName: "preview_unlocks_customer_id_fkey", columns: ["customer_id"], isOneToOne: false, referencedRelation: "preview_customers", referencedColumns: ["id"] }, { foreignKeyName: "preview_unlocks_product_id_fkey", columns: ["product_id"], isOneToOne: false, referencedRelation: "products", referencedColumns: ["id"] }
                  ]
                },"studio_settings": {
                  Row: {
                    "daily_limit": number,"id": number,"preview_price": number,"updated_at": string,"visitor_limit": number
                  }
                  ComputedFields: never
                  Insert: {
                    "daily_limit"?: number,"id"?: number,"preview_price"?: number,"updated_at"?: string,"visitor_limit"?: number
                  }
                  Update: {
                    "daily_limit"?: number,"id"?: number,"preview_price"?: number,"updated_at"?: string,"visitor_limit"?: number
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "hits": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "hits"?: number,"key": string,"window_start"?: string
                  }
                  Update: {
                    "hits"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"review_photos": {
                  Row: {
                    "height": number,"id": string,"path": string,"review_id": string,"sort_order": number,"width": number
                  }
                  ComputedFields: never
                  Insert: {
                    "height": number,"id"?: string,"path": string,"review_id": string,"sort_order"?: number,"width": number
                  }
                  Update: {
                    "height"?: number,"id"?: string,"path"?: string,"review_id"?: string,"sort_order"?: number,"width"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "review_photos_review_id_fkey"
      columns: ["review_id"]
isOneToOne: false
      referencedRelation: "reviews"
      referencedColumns: ["id"]
    }
                  ]
                },"review_private": {
                  Row: {
                    "consented_at": string,"email": string,"review_id": string,"visitor_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "consented_at"?: string,"email": string,"review_id": string,"visitor_hash"?: string
                  }
                  Update: {
                    "consented_at"?: string,"email"?: string,"review_id"?: string,"visitor_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "review_private_review_id_fkey"
      columns: ["review_id"]
isOneToOne: true
      referencedRelation: "reviews"
      referencedColumns: ["id"]
    }
                  ]
                },"reviews": {
                  Row: {
                    "admin_response": string,"body": string,"created_at": string,"customer_name": string,"id": string,"is_verified_purchase": boolean,"product_id": string,"rating": number,"responded_at": string | null,"status": Database["public"]['Enums']["review_status"],"title": string,"vehicle": string,"verified_at": string | null,"verified_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "admin_response"?: string,"body": string,"created_at"?: string,"customer_name": string,"id"?: string,"is_verified_purchase"?: boolean,"product_id": string,"rating": number,"responded_at"?: string | null,"status"?: Database["public"]['Enums']["review_status"],"title": string,"vehicle"?: string,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Update: {
                    "admin_response"?: string,"body"?: string,"created_at"?: string,"customer_name"?: string,"id"?: string,"is_verified_purchase"?: boolean,"product_id"?: string,"rating"?: number,"responded_at"?: string | null,"status"?: Database["public"]['Enums']["review_status"],"title"?: string,"vehicle"?: string,"verified_at"?: string | null,"verified_by"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "reviews_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reviews_verified_by_fkey"
      columns: ["verified_by"]
isOneToOne: false
      referencedRelation: "admin_profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"role_permissions": {
                  Row: {
                    "is_default": boolean,"permission_id": string,"role_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "is_default"?: boolean,"permission_id": string,"role_id": string
                  }
                  Update: {
                    "is_default"?: boolean,"permission_id"?: string,"role_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "role_permissions_permission_id_fkey"
      columns: ["permission_id"]
isOneToOne: false
      referencedRelation: "permissions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "role_permissions_role_id_fkey"
      columns: ["role_id"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["id"]
    }
                  ]
                },"roles": {
                  Row: {
                    "description": string,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string,"id": string,"name": string
                  }
                  Update: {
                    "description"?: string,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"site_settings": {
                  Row: {
                    "address": string,"grievance_contact": string,"importer_details": string,"business_hours": string,"cod_conditions": string,"company_name": string,"email": string,"footer_description": string,"ga4_id": string,"google_site_verification": string,"id": number,"instagram_username": string,"logo_media_id": string | null,"phone_number": string,"shipping_info": string,"social_links": NonNullable<Json>,"tagline": string,"updated_at": string,"whatsapp_number": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string,"grievance_contact"?: string,"importer_details"?: string,"business_hours"?: string,"cod_conditions"?: string,"company_name"?: string,"email"?: string,"footer_description"?: string,"ga4_id"?: string,"google_site_verification"?: string,"id"?: number,"instagram_username"?: string,"logo_media_id"?: string | null,"phone_number"?: string,"shipping_info"?: string,"social_links"?: NonNullable<Json>,"tagline"?: string,"updated_at"?: string,"whatsapp_number"?: string
                  }
                  Update: {
                    "address"?: string,"grievance_contact"?: string,"importer_details"?: string,"business_hours"?: string,"cod_conditions"?: string,"company_name"?: string,"email"?: string,"footer_description"?: string,"ga4_id"?: string,"google_site_verification"?: string,"id"?: number,"instagram_username"?: string,"logo_media_id"?: string | null,"phone_number"?: string,"shipping_info"?: string,"social_links"?: NonNullable<Json>,"tagline"?: string,"updated_at"?: string,"whatsapp_number"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "site_settings_logo_media_id_fkey"
      columns: ["logo_media_id"]
isOneToOne: false
      referencedRelation: "media"
      referencedColumns: ["id"]
    }
                  ]
                },"site_visits": {
                  Row: {
                    "day": string,"visitor_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "day"?: string,"visitor_hash": string
                  }
                  Update: {
                    "day"?: string,"visitor_hash"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "catalogue":
{ Args: { "p_brand"?: string,"p_category"?: string,"p_fit"?: string,"p_limit"?: number,"p_model"?: string,"p_new"?: boolean,"p_offset"?: number,"p_q"?: string,"p_sort"?: string,"p_stock"?: string,"p_year"?: number }; Returns: {
              "id": string,"total": number
            }[]
                           },
"dashboard_stats":
{ Args: { "p_from": string,"p_to": string }; Returns: Json
                           },
"hit_rate_limit":
{ Args: { "p_key": string,"p_limit": number,"p_window_seconds": number }; Returns: boolean
                           },
"preview_price":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"use_preview":
{ Args: { "p_brand": string,"p_car": string,"p_colour": string,"p_customer": string,"p_fuel": string,"p_model": string,"p_name": string,"p_product": string,"p_year": number }; Returns: string
                           },
"make_super_admin":
{ Args: { "p_email": string }; Returns: string
                           },
"next_sku":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"save_product":
{ Args: { "p": Json }; Returns: string
                           },
"set_stock_status":
{ Args: { "p_product": string,"p_status": Database["public"]['Enums']["stock_status"] }; Returns: undefined
                           },
"track_contact_click":
{ Args: { "p_channel": Database["public"]['Enums']["contact_channel"],"p_page": string,"p_product": string,"p_visitor": string }; Returns: undefined
                           },
"track_product_view":
{ Args: { "p_product": string,"p_visitor": string }; Returns: undefined
                           },
"track_visit":
{ Args: { "p_visitor": string }; Returns: undefined
                           },
"vehicle_options":
{ Args: Record<PropertyKey, never>; Returns: {
              "brand_name": string,"brand_slug": string,"model_name": string,"model_slug": string,"year_from": number,"year_to": number,"is_luxury": boolean
            }[]
                           }
          }
          Enums: {
            "contact_channel": "whatsapp"|"instagram"|"phone","media_kind": "image"|"video"|"external_video","media_role": "photo"|"demo_video"|"installation_video"|"exhaust_sound","product_status": "draft"|"published"|"archived","review_status": "pending"|"approved"|"rejected"|"hidden","stock_status": "in_stock"|"limited_stock"|"out_of_stock"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "contact_channel": ["whatsapp", "instagram", "phone"],"media_kind": ["image", "video", "external_video"],"media_role": ["photo", "demo_video", "installation_video", "exhaust_sound"],"product_status": ["draft", "published", "archived"],"review_status": ["pending", "approved", "rejected", "hidden"],"stock_status": ["in_stock", "limited_stock", "out_of_stock"]
          }
        }
} as const
