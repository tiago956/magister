-- Nova função: Equipe de gestão (marketing, zeladoria, recepção).
-- Fica numa migração própria porque um valor novo de enum só pode ser usado depois de gravado.
alter type public.papel add value if not exists 'equipe';
