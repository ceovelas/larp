# LARP для Claude

LARP это моя CRM: ceovelas.github.io/larp
Данные лежат в Supabase, проект rasxfuhxmqiygywscddd. Работай через коннектор Supabase (execute_sql).

## Сделки, таблица larp_deals
Одна строка = один человек или одна сделка по любому проекту. Все суммы только в рублях.

- project: имя папки клиента (Лера, Вика, Никита, Элина, Настя) или Мои для моих личных продаж
- name: имя человека, handle: @ник
- product: продукт (бери название из larp_products, если он там есть), product_id: id продукта
- amount: сумма продажи в рублях
- share: моя доля в рублях
- pct и deduct_pct: мой процент и вычет из продукта (для справки)
- status:
  - lead: лид, только интерес
  - work: в работе, переписка или созвон
  - scheduled: договорились об оплате, дата в pay_date
  - paid: оплачено, pay_date = дата оплаты
  - lost: отказ
- source: Директ, Бот, Рассылка, Threads, Рекомендация, Другое
- note: короткая заметка

### Как считать мою долю
Возьми продукт из larp_products (project, name, price, pct, deduct_pct).
share = amount * (1 - deduct_pct / 100) * pct / 100, округли до рубля.
Если продукта нет, спроси меня про процент.

### Правила
- Если человек уже есть в журнале (тот же project и handle или name), обнови его строку, новую не создавай.
- Когда оплата пришла, ставь status = 'paid' и pay_date. Доход на Главной и баланс проекта посчитаются сами.
- В larp_payments руками не пиши, туда пишет база сама.
- Ничего не удаляй без моей команды.

### Примеры
Новый лид:
```sql
insert into larp_deals (project, name, handle, product, status, source)
values ('Вика', 'Анастасия', '@nasstwks', 'Ведение', 'lead', 'Бот');
```

Договорились об оплате на 5 января:
```sql
update larp_deals set status = 'scheduled', pay_date = '2027-01-05', amount = 15000, share = 5640
where project = 'Вика' and handle = '@nasstwks';
```

Оплата пришла:
```sql
update larp_deals set status = 'paid', pay_date = current_date
where project = 'Вика' and handle = '@nasstwks';
```

## Продукты, таблица larp_products
project, name, price (рубли), pct (мой процент), deduct_pct (вычет до процента, например 6 за Продамус), archived.
Я завожу их сам в LARP в разделе Настройки.

## Остальное
- larp_payments: мой доход по дням, withdrawn_at = когда вывел (null = лежит на балансе)
- larp_week_goals: цели недели (week = понедельник)
- larp_strategies: стратегии
