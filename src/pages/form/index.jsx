import {useEffect, useState} from "react";
import Input from "../../components/input";
import {statusOptions, typeOptions} from "../../utils/constants";
import styles from "./form.module.scss";
import api from "../../utils/api";
import {toast} from "react-toastify";
import {useNavigate, useParams} from "react-router-dom";
import {useDispatch} from "react-redux";
import {createJob, updateJob} from "../../redux/slices/jobSlice";

const Form = () => {
  const {id} = useParams();

  const [selectedStatus, setSelectedStatus] = useState();
  const [editItem, setEditItem] = useState(null);

  const navigate = useNavigate();

  const dispatch = useDispatch();

  // Düzenlenecek başvurunun API'dan verisini al
  useEffect(() => {
    // Oluşturma modunda ise fonksiyonu durdur
    if (!id) return setEditItem(null);

    api.get(`/jobs/${id}`).then((res) => {
      setEditItem(res.data);
      setSelectedStatus(res.data.status);
    });
  }, []);

  console.log(editItem);

  // Form gönderilince
  const handleSubmit = (e) => {
    // Sayfa yenilemesini engelle
    e.preventDefault();

    // Formdaki verileri bir nesnenin içerisine aktar
    const formData = new FormData(e.target);
    const jobData = Object.fromEntries(formData.entries());

    if (id) {
      // Başvuruyu güncelleme isteği at
      api
        .patch(`/jobs/${id}`, jobData)
        .then((res) => {
          dispatch(updateJob(res.data));

          toast.success("Başvuru güncellendi");

          navigate("/");
        })
        .catch(() => toast.error("Başvuru güncellenemedi."));
    } else {
      // API ya yeni bir istek oluşturma isteği at
      api
        .post("/jobs", jobData)
        .then((res) => {
          // Reducer haber ver
          dispatch(createJob(res.data));

          // Bildirim gönder
          toast.success("Başvuru oluşturuldu.");

          // Başvurular sayfasına yönlendir
          navigate("/");
        })
        .catch(() => toast.error("Başvurulu Oluşturulamadı."));
    }
  };

  // Seçilen status değerine göre tarih label'ını belirle
  const dateLabel =
    selectedStatus === "Mülakat"
      ? "Mülakat Tarihi"
      : selectedStatus === "Reddedildi"
      ? "Reddedilme Tarihi"
      : selectedStatus === "Kabul Edildi"
      ? "Kabul Edilme Tarihi"
      : "Başvuru Tarihi";

  // Seçilen status değerine göre tarih name'ini belirle
  const dateName =
    selectedStatus === "Mülakat"
      ? "interview_date"
      : selectedStatus === "Reddedildi"
      ? "rejection_date"
      : selectedStatus === "Kabul Edildi"
      ? "accept_date"
      : "date";

  // Seçilen status değerine göre date type belirle
  const dateType = selectedStatus === "Mülakat" ? "datetime-local" : "date";

  return (
    <div className={styles.formContainer}>
      <section>
        <h2>{id ? "Başvuruyu Güncelle" : "Başvuru Oluştur"}</h2>

        <form onSubmit={handleSubmit}>
          <Input label="Pozisyon" name="position" value={editItem?.position} />
          <Input label="Şirket" name="company" value={editItem?.company} />
          <Input label="Lokasyon" name="location" value={editItem?.location} />
          <Input
            label="Durum"
            name="status"
            options={statusOptions}
            onChange={(e) => setSelectedStatus(e.target.value)}
            value={editItem?.status}
          />
          <Input
            label="Tür"
            name="type"
            options={typeOptions}
            value={editItem?.type}
          />
          <Input
            label={dateLabel}
            name={dateName}
            type={dateType}
            value={editItem?.[dateName]}
          />

          <div className={styles.buttonWrapper}>
            <button>{id ? "Güncelle" : "Oluştur"}</button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default Form;
