import { useForm } from '@refinedev/antd';
import { useTranslate } from '@refinedev/core';
import { EditSide } from '../../layout/SidePanels';
import EventForm from './EventForm';

const EventEdit = () => {
  const translate = useTranslate();
  const { formProps, saveButtonProps, query } = useForm({ redirect: 'show' });
  return (
    <EditSide title={translate('app.events.edit')} saveButtonProps={saveButtonProps} isLoading={query?.isLoading}>
      <EventForm {...formProps} />
    </EditSide>
  );
};

export default EventEdit;
