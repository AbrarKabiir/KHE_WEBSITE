-- This script runs once in LocalPreview's new disposable database.
SET LOCAL TIME ZONE 'Asia/Dhaka';

INSERT INTO vacancy (building,flat,availability,published,show_flat,verified_on,expires_on) VALUES
    ('B-02','04','AVAILABLE_FOR_RENT',true,true,current_date-1,current_date+35),
    ('B-08','15','AVAILABLE_FOR_RENT',true,true,current_date-2,current_date+28),
    ('B-10','18','AVAILABLE_FOR_RENT',true,false,current_date-3,current_date+21),
    ('B-05','03','UNDER_MAINTENANCE',false,false,current_date-3,NULL),
    ('B-04','07','OCCUPIED',false,false,current_date-5,NULL);

INSERT INTO gallery_album (title,published) VALUES ('Sample album · A walk beneath the trees',true);

INSERT INTO community_post (type,title,description,category,public_visible,published,publish_at,pinned,priority) VALUES
    ('NOTICE','Playground path resurfacing','Sample notice. The office has set aside a morning for path repairs around the playing field.','Maintenance',true,true,now()-interval '1 day',true,'IMPORTANT'),
    ('NOTICE','Share a photograph for the estate album','Sample notice. Residents can bring a photograph and a short caption to the society office for review.','Community',true,true,now()-interval '3 days',false,'NORMAL'),
    ('NOTICE','Resident statement review','Sample resident notice. The latest simulated monthly statement is available in the portal.','Accounts',false,true,now()-interval '2 days',false,'NORMAL');

INSERT INTO community_post (type,title,description,category,public_visible,published,publish_at,starts_at,ends_at,location,rsvp_enabled,album_id) VALUES
    ('EVENT','Afternoon cricket on the field','Sample event. Residents can register for a friendly match and meet beside the pitch.','Sport',true,true,now()-interval '2 days',
        current_date+5+time '16:00',current_date+5+time '18:00','Estate playground',true,NULL),
    ('EVENT','A walk beneath the trees','Sample archive event. An estate photography walk through the shaded lanes, with a photograph from the collection.','Photography',true,true,
        now()-interval '15 days',current_date-10+time '07:00',current_date-10+time '08:00','Estate lanes',false,(SELECT id FROM gallery_album));

INSERT INTO heritage_entry (year,title,story,source_note,submitted_by,status) SELECT
    1984,'The estate takes root','Kallyanpur Housing Estate was established in 1984.','Sample entry drawn from the estate project specification.',id,'PUBLISHED'
    FROM account WHERE role='SUPER_ADMIN';
INSERT INTO heritage_entry (year,title,story,source_note,submitted_by,status) SELECT
    extract(year FROM current_date),'Under the rain trees','A fictional sample contribution about a shaded afternoon walk.','Demonstration submission awaiting review.',id,'PENDING'
    FROM account WHERE full_name='Demo Resident';

INSERT INTO sandbox_charge (label,amount) VALUES ('Sample society service charge',1250),('Sample grounds upkeep',250);
INSERT INTO sandbox_invoice (resident_id,building,flat,period,due_date,issued_at)
    SELECT a.id,a.building,a.flat,period::date,period::date+14,period FROM account a CROSS JOIN
    generate_series(date_trunc('month',current_date)-interval '1 month',date_trunc('month',current_date),interval '1 month') period
    WHERE a.full_name='Demo Resident';
INSERT INTO sandbox_invoice_item (invoice_id,line,description,amount)
    SELECT i.id,row_number() OVER (PARTITION BY i.id ORDER BY c.id),c.label,c.amount FROM sandbox_invoice i CROSS JOIN sandbox_charge c;
INSERT INTO sandbox_payment (reference,invoice_id,amount,outcome,recorded_at)
    SELECT gen_random_uuid(),id,1500,'SETTLED',issued_at+interval '1 day' FROM sandbox_invoice ORDER BY period LIMIT 1;
INSERT INTO society_financial_summary (period,income,expenses,published)
    VALUES ((date_trunc('month',current_date)-interval '1 month')::date,185000,142500,true);

INSERT INTO maintenance_request (resident_id,title,description,category,status,priority,assignee_id,submitted_at)
    SELECT id,'Stair landing light','Sample request. A landing light needs a replacement bulb.','Electrical','IN_PROGRESS','NORMAL',
    (SELECT id FROM account WHERE full_name='Sample Maintenance Desk'),now()-interval '3 days' FROM account WHERE full_name='Demo Resident';
INSERT INTO maintenance_update (request_id,actor_id,status,response,occurred_at)
    SELECT r.id,a.id,'IN_PROGRESS','Sample office response. The maintenance desk has scheduled a visit.',now()-interval '1 day'
    FROM maintenance_request r CROSS JOIN account a WHERE a.role='SUPER_ADMIN';
INSERT INTO community_report (resident_id,kind,title,details,status)
    SELECT id,'FOUND','Blue water bottle','Sample item found near the field. Collect it at the society office.','PUBLISHED' FROM account WHERE full_name='Demo Resident';
INSERT INTO community_report (resident_id,kind,title,details,status)
    SELECT id,'LOST','A notebook with a green cover','Fictional report for the office moderation queue.','PENDING' FROM account WHERE full_name='Demo Resident';
INSERT INTO directory_contact (label,phone,published,verified_on) VALUES ('Sample desk · demonstration number','000 000 0000',true,current_date);
INSERT INTO audit_log (actor_id,action,subject,occurred_at)
    SELECT a.id,'APPLICATION_APPROVE',r.id::text,now()-interval '29 days' FROM account a CROSS JOIN account r
    WHERE a.role='SUPER_ADMIN' AND r.full_name='Demo Resident';
