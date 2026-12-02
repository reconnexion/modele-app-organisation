import { ShowSide } from '../../layout/SidePanels';
import { useShow } from '@refinedev/core';
import EventDetails from './EventDetails';
import { WebPageButton } from '../../common/WebPage';

const EventShow = () => {
  const { result: record, query } = useShow();
  return (
    <ShowSide isLoading={query.isLoading} title={record?.name} extraButtons={<WebPageButton url={record?.url} />}>
      <EventDetails record={record} />
    </ShowSide>
  );
};

export default EventShow;
